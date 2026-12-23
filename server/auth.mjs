import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { check, read, update } from './database.mjs'
const derive = promisify(scrypt)
const ttl = 4 * 60 * 60 * 1000
const cookie = '__Host-iu_session'
const token = () => randomBytes(32).toString('hex')
const digest = (s) => createHash('sha256').update(s).digest('hex')
function validPassword(p) {
  check(
    typeof p === 'string' && p.trim().length >= 12 && p.length <= 128,
    400,
    'Use 12 to 128 characters.',
  )
}
async function key(password, salt) {
  return derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
}
export async function createOwner(password) {
  validPassword(password)
  const salt = token()
  return { salt, hash: (await key(password, salt)).toString('hex'), sessions: [], attempts: [] }
}
export function session(req) {
  const raw = req.headers
    .get('cookie')
    ?.split(/;\s*/)
    .find((v) => v.startsWith(cookie + '='))
    ?.slice(cookie.length + 1)
  return /^[a-f0-9]{64}$/.test(raw || '') ? digest(raw) : ''
}
export function sessionCookie(secret = '') {
  return (
    cookie +
    '=' +
    secret +
    '; Path=/; Max-Age=' +
    (secret ? ttl / 1000 : 0) +
    '; HttpOnly; Secure; SameSite=Strict'
  )
}
function active(doc, id) {
  return doc.sessions.some((s) => s.id === id && s.until > Date.now())
}
export async function authorized(id) {
  return !!id && active(await read('owner'), id)
}
export async function login(body, id, change) {
  const password = body?.password
  validPassword(password)
  const entry = change ? body.current : password
  validPassword(entry)
  const now = Date.now()
  const { salt, hash } = await update('owner', (doc) => {
    if (change) check(active(doc, id), 401, 'Sign in again.')
    doc.attempts = doc.attempts.filter((t) => t > now - 60000)
    check(doc.attempts.length < 8, 429, 'Please wait a minute before trying again.')
    doc.attempts.push(now)
    return { salt: doc.salt, hash: doc.hash }
  })
  check(
    timingSafeEqual(await key(entry, salt), Buffer.from(hash, 'hex')),
    401,
    'Incorrect password.',
  )
  if (change) check(password !== entry, 400, 'Use a different password.')
  const next = change ? await createOwner(password) : null
  const secret = token()
  await update('owner', (doc) => {
    check(doc.hash === hash && (!change || active(doc, id)), 401, 'Sign in again.')
    if (change) Object.assign(doc, next)
    doc.attempts = []
    doc.sessions = doc.sessions.filter((s) => s.id !== id && s.until > Date.now()).slice(-7)
    doc.sessions.push({ id: digest(secret), until: Date.now() + ttl })
  })
  return sessionCookie(secret)
}
export async function logout(id) {
  if (await authorized(id))
    await update('owner', (doc) => {
      doc.sessions = doc.sessions.filter((s) => s.id !== id)
    })
  return sessionCookie()
}
