import { randomUUID } from 'node:crypto'
import { check, update, read } from './database.mjs'
import { contact } from './validate-contact.mjs'

const minute = 60000
function find(doc, id) {
  const entry = doc.entries.find((e) => e.id === id)
  check(entry, 404, 'Message not found.')
  return entry
}
const available = (e) =>
  e.notification === 'pending' && Date.now() - e.lastAttempt > minute ? 'failed' : e.notification
export async function messages() {
  return (await read('inbox')).entries.map((e) => ({
    id: e.id,
    name: e.name,
    email: e.email,
    message: e.message,
    createdAt: e.createdAt,
    read: e.read,
    notification: available(e),
  }))
}
// FormSubmit's browser API returns its result to the submitting browser.
// Accept a one-use receipt for this single attempt. It grants no read access.
export async function reportDelivery(body) {
  check(
    typeof body?.receipt === 'string' &&
      body.receipt.length === 36 &&
      ['sent', 'failed', 'unconfigured'].includes(body.notification),
    400,
    'Invalid delivery receipt.',
  )
  await update('inbox', (doc) => {
    const e = doc.entries.find((row) => row.receipt === body.receipt)
    check(e && available(e) === 'pending', 409, 'This email attempt has expired.')
    delete e.receipt
    e.notification = body.notification
  })
  return { ok: true }
}
export async function receive(body) {
  const note = contact(body)
  const { state } = await read('portfolio')
  check(
    state.content.contactVisible && state.content.email,
    404,
    'The contact form is unavailable.',
  )
  const now = Date.now()
  const entry = {
    id: randomUUID(),
    receipt: randomUUID(),
    ...note,
    createdAt: new Date(now).toISOString(),
    read: false,
    notification: 'pending',
    lastAttempt: now,
  }
  await update('inbox', (doc) => {
    doc.recent = doc.recent.filter((t) => now - t < minute)
    check(doc.recent.length < 5, 429, 'Please wait a minute and try again.')
    check(
      !doc.entries.some(
        (e) =>
          Date.parse(e.createdAt) > now - minute &&
          e.email.toLowerCase() === note.email.toLowerCase() &&
          e.message === note.message,
      ),
      429,
      'This message was already received.',
    )
    check(doc.entries.length < 500, 503, 'Inbox full. Please use the email link instead.')
    doc.entries.unshift(entry)
    doc.recent.push(now)
  })
  return { ok: true, receipt: entry.receipt }
}
export async function manageMessage(action, body) {
  const entry = await update('inbox', (doc) => {
    const note = find(doc, body?.id)
    if (action === 'delete') doc.entries = doc.entries.filter((e) => e.id !== note.id)
    else if (action === 'read') {
      check(typeof body.read === 'boolean', 400, 'Choose a read status.')
      note.read = body.read
    } else if (action === 'received') {
      note.notification = 'received'
      delete note.receipt
    } else {
      check(
        ['failed', 'unconfigured'].includes(available(note)),
        409,
        'This email was already requested. Refresh the inbox.',
      )
      note.notification = 'pending'
      note.lastAttempt = Date.now()
      note.receipt = randomUUID()
      return note
    }
  })
  return entry ? { ok: true, receipt: entry.receipt } : { ok: true }
}
