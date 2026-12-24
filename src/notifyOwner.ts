// Send only after the server has durably saved the message. A failed or
// interrupted request stays in Studio so the owner can retry it.
export async function notifyOwner(
  receipt: string,
  note: { name: string; email: string; message: string },
) {
  let notification: 'sent' | 'failed' | 'unconfigured' = 'failed'
  try {
    const r = await fetch('https://formsubmit.co/ajax/ibadullahse@gmail.com', {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'origin',
      keepalive: true,
      signal: AbortSignal.timeout(35000),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: note.name,
        email: note.email,
        message: note.message,
        _subject: 'Portfolio inquiry from ' + note.name,
        _template: 'table',
        _captcha: 'false',
        _url: 'https://www.ibadullah.tech/',
      }),
    })
    if (r.ok) {
      const reply = await r.json()
      if (/activat|confirm your email|check your email/i.test(reply?.message || ''))
        notification = 'unconfigured'
      else if (reply?.success === true || reply?.success === 'true') notification = 'sent'
    }
  } catch {
    /* The saved message remains available in Studio. */
  }
  try {
    await fetch('/api/contact/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receipt, notification }),
      keepalive: true,
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    /* An expired attempt can be retried by the owner. */
  }
  return notification
}
