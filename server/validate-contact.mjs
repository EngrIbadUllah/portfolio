export class InboxError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function field(input, name, max, multiline = false) {
  const value = typeof input === 'string' ? input : ''
  const invalid = multiline
    ? /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/.test(value.replaceAll('\r\n', '\n'))
    : /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(value)
  if (!value.trim() || value.length > max || invalid)
    throw new InboxError(400, 'Check your ' + name + ' (1–' + max + ' characters).')
  return value.trim().replaceAll('\r\n', '\n')
}

export function contact(body) {
  if (body?.website !== undefined && body.website !== '')
    throw new InboxError(400, 'Invalid contact form.')
  const name = field(body?.name, 'name', 80)
  const email = field(body?.email, 'email', 160)
  const message = field(body?.message, 'message', 2000, true)
  const [local, ...domains] = email.split(/@/)
  const labels = domains[0]?.split('.') || []
  if (
    domains.length !== 1 ||
    labels.length < 2 ||
    !/^[a-z0-9_+.'%-]{1,64}$/i.test(local) ||
    /^\.|\.$|\.\./.test(local) ||
    labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  )
    throw new InboxError(400, 'Enter a valid email address.')
  return { name, email, message }
}
