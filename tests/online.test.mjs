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

test('Case study drafts stay in Studio and can be published, shared and restored', async () => {
  const cookie = await signIn()
  const content = structuredClone(initial.content)
  const project = content.projects[0]
  project.study = {
    ...project.study,
    enabled: false,
    headline: 'Unpublished headline',
    caption: 'Private caption',
  }
  project.mobileAlt = 'Custom phone screenshot description'
  const save = async (revision, content) =>
    call('/api/save', { cookie, body: { content, revision } })
  const draft = await save(0, content)
  assert.equal(draft.status, 200)
  assert.equal((await draft.json()).content.projects[0].study.caption, 'Private caption')
  for (const path of ['/api/portfolio', '/']) {
    const response = await (await call(path)).text()
    assert(!response.includes('Unpublished headline'))
    assert(!response.includes('Private caption'))
  }
  assert(!(await (await call('/api/portfolio')).json()).content.projects[0].study)
  project.study.enabled = true
  project.study.headline = 'Checking <a> tag and </script> in editorial copy'
  assert.equal((await save(1, content)).status, 200)
  const published = (await (await call('/api/portfolio')).json()).content.projects[0]
  assert.deepEqual(published.study, project.study)
  assert.equal(published.mobileAlt, project.mobileAlt)
  assert(!(await (await call('/')).text()).includes(project.study.headline))
  const history = await (await call('/api/history', { cookie })).json()
  assert.equal(history[0].content.projects[0].study.enabled, false)
  assert.equal((await save(2, history[0].content)).status, 200)
  assert(!(await (await call('/api/portfolio')).json()).content.projects[0].study)
})

test('Legacy projects and partial drafts save. Published studies require all fields within limits.', async () => {
  const cookie = await signIn()
  const save = async (revision, content) =>
    call('/api/save', { cookie, body: { revision, content } })
  const content = structuredClone(initial.content)
  const p = content.projects[1],
    study = p.study
  delete p.study
  const legacy = await save(0, content)
  assert.equal(legacy.status, 200)
  assert.equal((await legacy.json()).content.projects[1].study.enabled, false)
  for (const key of ['headline', 'challenge', 'solution', 'result']) {
    p.study = { ...study, [key]: '  ' }
    assert.equal((await save(1, content)).status, 400)
  }
  p.study = { ...study, solution: 'x'.repeat(1401) }
  assert.equal((await save(1, content)).status, 400)
  p.study = { enabled: false, challenge: 'In progress' }
  assert.equal((await save(1, content)).status, 200)
  p.visible = false
  p.study = study
  assert.equal((await save(2, content)).status, 200)
  const snapshot = await (await call('/api/portfolio')).json()
  assert(!snapshot.content.projects.some((item) => item.id === p.id))
  assert.equal((await call('/api/save', { body: { revision: 3, content } })).status, 401)
})

function recognitionFixture() {
  const item = {
    id: 'first',
    visible: true,
    title: 'Test item',
    subtitle: 'Test issuer',
    body: 'Test quote',
    date: '2026',
    url: 'https://example.org/item',
    asset: '',
  }
  const groups = ['testimonials', 'achievements', 'certificates'].map((id) => ({
    id,
    visible: true,
    title: 'Test ' + id,
    items: [{ ...item, id, title: 'Item for ' + id }],
  }))
  return { title: 'Test recognition', visible: true, groups }
}

function saveRecognition(cookie, revision, recognition) {
  return call('/api/save', {
    cookie,
    body: { revision, content: { ...initial.content, recognition } },
  })
}

async function checkPublicRecognition(expected) {
  const data = await (await call('/api/portfolio')).json()
  const html = await (await call('/')).text()
  const embedded = JSON.parse(
    html.match(/<script type="application\/json" id="site-data">([\s\S]*?)<\/script>/)[1],
  )
  for (const { content } of [data, embedded]) assert.deepEqual(content.recognition, expected)
}

test('Recognition preserves Studio drafts and ordering, filters public copies, and restores history', async () => {
  const cookie = await signIn()
  const section = recognitionFixture()
  const [quotes, milestones, certificates] = section.groups
  const draft = { ...quotes.items[0], id: 'draft', title: '', body: '', visible: false }
  quotes.items.unshift(draft)
  milestones.items = []
  certificates.visible = false
  const first = await saveRecognition(cookie, 0, section)
  assert.equal(first.status, 200)
  assert.deepEqual((await first.json()).content.recognition, section)
  await checkPublicRecognition({
    ...section,
    groups: [{ ...quotes, items: quotes.items.slice(1) }],
  })

  certificates.visible = true
  section.groups.reverse()
  Object.assign(draft, { visible: true, title: 'Test author', body: 'Approved quote' })
  assert.equal((await saveRecognition(cookie, 1, section)).status, 200)
  await checkPublicRecognition({ ...section, groups: [certificates, quotes] })

  section.visible = false
  assert.equal((await saveRecognition(cookie, 2, section)).status, 200)
  await checkPublicRecognition(undefined)
  const [previous] = await (await call('/api/history', { cookie })).json()
  assert.equal((await saveRecognition(cookie, 3, previous.content.recognition)).status, 200)
  await checkPublicRecognition({ ...section, visible: true, groups: [certificates, quotes] })

  // A pre-Recognition revision has no section at all.
  assert.equal((await saveRecognition(cookie, 4, undefined)).status, 200)
  await checkPublicRecognition(undefined)
})

test('Private attachments stay protected until published and cannot be deleted while in use', async () => {
  const cookie = await signIn()
  const upload = await call('/api/media', {
    cookie,
    headers: { 'content-type': 'application/pdf', 'x-file-name': 'Credential.pdf' },
    raw: Buffer.from('%PDF-1.7\n%%EOF'),
  })
  assert.equal(upload.status, 201)
  const { id } = await upload.json()
  const path = '/api/media/' + id
  const remove = () => call('/api/media/delete', { cookie, body: { id } })
  const section = recognitionFixture()
  const [quotes, milestones, certificates] = section.groups
  quotes.items[0].asset = id
  assert.equal((await saveRecognition(cookie, 0, section)).status, 400)
  quotes.items = []
  milestones.items = []
  const certificate = certificates.items[0]
  certificate.asset = id
  certificate.visible = false
  assert.equal((await saveRecognition(cookie, 0, section)).status, 200)
  await checkPublicRecognition(undefined)
  assert.equal((await call(path)).status, 404)
  assert.equal((await call(path, { cookie })).status, 200)
  assert.equal((await remove()).status, 409)

  certificate.visible = true
  assert.equal((await saveRecognition(cookie, 1, section)).status, 200)
  const download = await call(path)
  assert.equal(download.status, 200)
  assert.equal(download.headers.get('content-type'), 'application/pdf')
  assert.doesNotMatch(download.headers.get('content-disposition'), /Ibad_Ullah_CV/)

  certificates.visible = false
  assert.equal((await saveRecognition(cookie, 2, section)).status, 200)
  assert.equal((await call(path)).status, 404)
  assert.equal((await remove()).status, 409)

  const photo = await call('/api/media', {
    cookie,
    headers: { 'content-type': 'image/png', 'x-file-name': 'Photo.png' },
    raw: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    ),
  })
  assert.equal(photo.status, 201)
  const avatar = (await photo.json()).id
  quotes.items = [{ ...certificate, id: 'quote', asset: avatar }]
  milestones.items = [{ ...certificate, id: 'milestone' }]
  certificate.asset = ''
  assert.equal((await saveRecognition(cookie, 3, section)).status, 200)
  assert.equal((await call('/api/media/' + avatar)).status, 200)
  assert.equal((await call(path)).status, 200)
  milestones.items = []
  assert.equal((await saveRecognition(cookie, 4, section)).status, 200)
  assert.equal((await remove()).status, 200)
})

test('Recognition validates group identity, required fields, links, files and limits before saving', async () => {
  const cookie = await signIn()
  const section = recognitionFixture()
  const [quotes, milestones, certificates] = section.groups
  const reject = async (groups) => {
    const response = await saveRecognition(cookie, 0, { ...section, groups })
    assert.equal(response.status, 400)
  }
  await reject([quotes, milestones])
  await reject([quotes, milestones, quotes])
  await reject([quotes, milestones, { ...certificates, id: 'unknown' }])
  await reject([
    quotes,
    milestones,
    { ...certificates, items: [{ ...certificates.items[0], subtitle: ' ' }] },
  ])
  const item = quotes.items[0]
  for (const patch of [
    { title: ' ' },
    { body: ' ' },
    { body: 'x'.repeat(601) },
    { url: 'javascript:void(0)' },
    { asset: '0'.repeat(32) + '.png' },
  ]) {
    await reject([{ ...quotes, items: [{ ...item, ...patch }] }, milestones, certificates])
  }
  await reject([{ ...quotes, items: [item, item] }, milestones, certificates])
  quotes.items = Array.from({ length: 31 }, (_, i) => ({ ...item, id: 'q' + i }))
  await reject(section.groups)
  quotes.items.pop()
  assert.equal((await saveRecognition(cookie, 0, section)).status, 200)
})
