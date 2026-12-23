import { randomUUID } from 'node:crypto'
import { check, update, read } from './database.mjs'
import { contact } from './validate-contact.mjs'

const recipient = 'ibadullahse@gmail.com'
const site = 'https://www.ibadullah.tech'
const minute = 60000
export async function sendNotification(entry) {
  try {
    const response = await fetch('https://formsubmit.co/ajax/' + recipient, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(9500),
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Origin: site,
        Referer: site + '/',
      },
      body: JSON.stringify({
        name: entry.name,
        email: entry.email,
        message: entry.message,
        received: entry.createdAt,
        inbox: site + '/admin',
        _subject: 'Portfolio inquiry from ' + entry.name,
        _template: 'table',
        _url: site + '/',
        _captcha: 'false',
      }),
    })
    if (!response.ok) {
      console.warn('Notification HTTP', response.status)
      return 'failed'
    }
    const result = await response.json()
    if (/activat|confirm your email|check your email/i.test(result?.message || '')) {
      console.warn('Notification activation required')
      return 'unconfigured'
    }
    if (![true, 'true'].includes(result?.success))
      console.warn(
        'Notification declined',
        /web server/i.test(result?.message || '')
          ? 'origin'
          : /captcha/i.test(result?.message || '')
            ? 'captcha'
            : 'other',
      )
    return [true, 'true'].includes(result?.success) ? 'sent' : 'failed'
  } catch (err) {
    console.warn('Notification request failed', err.name, err.cause?.code || '')
    return 'failed'
  }
}
function find(doc, id) {
  const entry = doc.entries.find((e) => e.id === id)
  check(entry, 404, 'Message not found.')
  return entry
}
const available = (e) =>
  e.notification === 'pending' && Date.now() - e.lastAttempt > minute ? 'failed' : e.notification
export async function messages() {
  return (await read('inbox')).entries.map((e) => ({ ...e, notification: available(e) }))
}
async function deliver(entry, notify) {
  const result = await notify(entry)
  await update('inbox', (doc) => {
    const current = doc.entries.find((e) => e.id === entry.id)
    if (current && current.lastAttempt === entry.lastAttempt) current.notification = result
  })
  return result
}
export async function receive(body, notify = sendNotification) {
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
  // A notification failure must never ask the visitor to submit the stored message again.
  try {
    await deliver(entry, notify)
  } catch {
    /* A pending message can be retried in Studio. */
  }
  return { ok: true }
}
export async function manageMessage(action, body, notify = sendNotification) {
  const entry = await update('inbox', (doc) => {
    const note = find(doc, body?.id)
    if (action === 'delete') doc.entries = doc.entries.filter((e) => e.id !== note.id)
    else if (action === 'read') {
      check(typeof body.read === 'boolean', 400, 'Choose a read status.')
      note.read = body.read
    } else {
      check(
        ['failed', 'unconfigured'].includes(available(note)),
        409,
        'This email was already requested. Refresh the inbox.',
      )
      note.notification = 'pending'
      note.lastAttempt = Date.now()
      return note
    }
  })
  if (!entry) return { ok: true }
  const notification = await deliver(entry, notify)
  check(
    notification === 'sent',
    502,
    notification === 'unconfigured'
      ? 'Activate the FormSubmit link in your email and retry.'
      : 'Email service unavailable. This message is safe in Studio.',
  )
  return { ok: true, notification }
}
