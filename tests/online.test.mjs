import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { BlobPreconditionFailedError } from '@vercel/blob'
import api from '../api/service.mjs'
import { initial } from '../server/content.mjs'
import { records, files, versionTag } from '../server/database.mjs'
import { createOwner } from '../server/auth.mjs'
import { receive, messages, manageMessage, reportDelivery } from '../server/inbox.mjs'

const site = 'https://www.ibadullah.tech'
const password = randomBytes(24).toString('hex')
const owner = await createOwner(password)
const contact = { name: 'Test', email: 'sender@example.org', message: 'Inquiry', website: '' }
let docs, versions, storage
beforeEach(() => {
  docs = structuredClone({
    owner,
    portfolio: { state: initial, history: [], media: [] },
    inbox: { entries: [], recent: [] },
  })
  versions = { owner: 1, inbox: 1, portfolio: 1 }
  storage = new Map()
  records.read = async (key) => ({ value: structuredClone(docs[key]), etag: versions[key] })
  records.replace = async (key, data, etag) => {
    if (versions[key] !== etag) throw new BlobPreconditionFailedError()
    docs[key] = structuredClone(data)
    versions[key]++
  }
  files.write = async (key, b) => {
    storage.set(key, b)
  }
  files.read = async (key) =>
    storage.has(key) ? { stream: new Response(storage.get(key)).body } : null
  files.remove = async (keys) => [keys].flat().forEach((k) => storage.delete(k))
})
function call(path, { cookie = '', body, headers = {}, raw } = {}) {
  const method = body || raw ? 'POST' : 'GET'
  return api.fetch(
    new Request(site + path, {
      method,
      headers: { cookie, origin: site, 'content-type': 'application/json', ...headers },
      body: raw ?? JSON.stringify(body),
    }),
  )
}
async function signIn() {
  const res = await call('/api/login', { body: { password } })
  assert.equal(res.status, 200)
  const cookie = res.headers.get('set-cookie')
  assert.match(cookie, /Secure; SameSite=Strict/)
  return cookie.split(';')[0]
}
test('Owner only, no open setup or cross-site mutations', async () => {
  for (const path of ['media', 'history', 'messages'])
    assert.equal((await call('/api/' + path)).status, 401)
  assert.equal((await call('/api/setup', { body: { password } })).status, 401)
  assert.equal(
    (await call('/api/login', { body: { password }, headers: { origin: 'https://example.org' } }))
      .status,
    403,
  )
  const cookie = await signIn()
  assert((await (await call('/api/session', { cookie })).json()).snapshot)
  await call('/api/logout', { cookie, body: {} })
  assert.equal((await call('/api/messages', { cookie })).status, 401)
})
test('Password changes invalidate other sessions', async () => {
  const a = await signIn(),
    b = await signIn()
  assert.equal(
    (
      await call('/api/password', {
        cookie: a,
        body: { current: password, password: randomBytes(26).toString('hex') },
      })
    ).status,
    200,
  )
  assert.equal((await call('/api/messages', { cookie: b })).status, 401)
})
test('Two simultaneous saves result in a single revision. Hidden data stays private.', async () => {
  const cookie = await signIn()
  const content = structuredClone(initial.content)
  content.contactVisible = false
  content.projects[0].visible = false
  content.projects[0].detail = 'removed case study'
  const save = () => call('/api/save', { cookie, body: { content, revision: 0 } })
  const responses = await Promise.all([save(), save()])
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409])
  assert.equal(docs.portfolio.history.length, 1)
  const home = await (await call('/')).text()
  assert.match(home, /site-data/)
  assert(!home.includes('removed case study'))
  assert(!home.includes(content.email))
  assert.equal((await call('/api/contact', { body: contact })).status, 404)
})
test('Message is durable before email and survives provider failure, retry and double submission', async () => {
  const { receipt } = await receive(contact)
  assert.equal(docs.inbox.entries[0].notification, 'pending')
  await reportDelivery({ receipt, notification: 'failed' })
  await assert.rejects(reportDelivery({ receipt, notification: 'sent' }), { status: 409 })
  const [first] = await messages()
  assert.equal(first.notification, 'failed')
  await assert.rejects(
    receive(contact, () => assert.fail()),
    { status: 429 },
  )
  const retry = await manageMessage('notify', first)
  assert.notEqual(retry.receipt, receipt)
  await reportDelivery({ receipt: retry.receipt, notification: 'sent' })
  await assert.rejects(
    manageMessage('notify', first, () => assert.fail()),
    { status: 409 },
  )
  await manageMessage('read', { id: first.id, read: true })
  assert.equal((await messages())[0].read, true)
  await manageMessage('delete', first)
  assert.equal((await messages()).length, 0)
})
test('Contact validation, scoped delivery reporting, no public message data', async (t) => {
  for (const data of [
    { website: 'spam' },
    { name: '' },
    { email: 'x@b.org\ncc:other' },
    { message: 'a'.repeat(2001) },
  ]) {
    assert.equal((await call('/api/contact', { body: { ...contact, ...data } })).status, 400)
  }

  const r = await call('/api/contact', { body: { ...contact, _cc: 'evil@example.org' } })
  assert.equal(r.status, 201)
  const { receipt } = await r.json()
  assert.equal(
    (await call('/api/contact/status', { body: { receipt, notification: 'sent' } })).status,
    200,
  )
  assert.equal(docs.inbox.entries[0].notification, 'sent')
  assert(!JSON.stringify(await messages()).includes(receipt))
  assert(!(await (await call('/api/portfolio')).text()).includes(contact.email))
})
test('A multi-part upload stays private until saved. Referenced media cannot be removed.', async () => {
  const cookie = await signIn()
  const chunk = 3 * 1024 * 1024
  const data = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(chunk), Buffer.from('%%EOF')])

  const id = crypto.randomUUID()
  const send = (part) =>
    call('/api/media', {
      cookie,
      headers: {
        'content-type': 'application/pdf',
        'x-upload-id': id,
        'x-part': String(part),
        'x-parts': '2',
        'x-file-name': 'File.pdf',
      },
      raw: data.subarray(chunk * part, chunk * (part + 1)),
    })
  assert.equal((await send(0)).status, 201)
  const file = await (await send(1)).json()
  assert.equal(file.size, data.length)
  const url = '/api/media/' + file.id
  assert.equal((await call(url)).status, 404)
  assert.equal((await call(url, { cookie })).status, 200)
  const saved = await call('/api/save', {
    cookie,
    body: { revision: 0, content: { ...initial.content, cv: file.id } },
  })
  assert.equal(saved.status, 200)
  assert.equal((await call(url)).status, 200)
  assert.equal((await call('/api/media/delete', { cookie, body: { id: file.id } })).status, 409)
  assert.equal((await call('/Ibad_Ullah_CV.pdf')).status, 200)
})
test('Preserve the version on compressed document reads', () => {
  assert.equal(versionTag('W/"v17"'), '"v17"')
  assert.equal(versionTag('"v18"'), '"v18"')
})
test('Only the owner can confirm a delivered email. Late replies cannot overwrite that decision.', async () => {
  const { receipt } = await receive(contact)
  const { id } = docs.inbox.entries[0]
  const confirm = (cookie) => call('/api/messages/received', { cookie, body: { id } })
  assert.equal((await confirm('')).status, 401)
  await assert.rejects(reportDelivery({ receipt, notification: 'received' }), { status: 400 })
  assert.equal((await confirm(await signIn())).status, 200)
  await assert.rejects(reportDelivery({ receipt, notification: 'failed' }), { status: 409 })
  assert.equal((await messages())[0].notification, 'received')
  await assert.rejects(manageMessage('notify', { id }), { status: 409 })
})
