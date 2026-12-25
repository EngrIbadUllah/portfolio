import { session, authorized, login, logout } from '../server/auth.mjs'
import { check, HttpError, read, update } from '../server/database.mjs'
import { cleanContent, publicSnapshot, studioSnapshot } from '../server/content.mjs'
import { InboxError } from '../server/validate-contact.mjs'
import { receive, messages, manageMessage, reportDelivery } from '../server/inbox.mjs'
import { upload, download, removeMedia } from '../server/media.mjs'
import { page } from '../server/page.mjs'
import { visit, analytics } from '../server/analytics.mjs'

function json(value, status = 200, cookie) {
  return Response.json(value, { status, headers: cookie ? { 'Set-Cookie': cookie } : {} })
}
async function bodyOf(req, limit) {
  check(
    req.headers.get('content-type')?.split(';')[0] === 'application/json',
    415,
    'Use a JSON request.',
  )
  const bytes = await req.arrayBuffer()
  check(bytes.byteLength <= limit, 413, 'Request too large.')
  try {
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    throw new HttpError(400, 'Invalid request.')
  }
}
async function save(body) {
  return update('portfolio', (doc) => {
    check(
      doc.state.revision === body?.revision,
      409,
      'Another tab saved changes. Copy your edits and refresh before saving.',
    )
    let content
    try {
      content = cleanContent(body.content, doc.media)
    } catch (e) {
      throw new HttpError(400, e instanceof TypeError ? 'Invalid content.' : e.message)
    }
    doc.history = [doc.state, ...doc.history].slice(0, 8)
    doc.state = { revision: doc.state.revision + 1, savedAt: new Date().toISOString(), content }
    return doc.state
  })
}
async function route(req) {
  const url = new URL(req.url)
  const path = url.pathname === '/api/service' ? url.searchParams.get('route') || '' : url.pathname
  const id = session(req)
  if (req.method === 'GET' || req.method === 'HEAD') {
    if (
      ['/', '/index.html', '/admin', '/admin/', '/sitemap.xml'].includes(path) ||
      path.startsWith('/projects/')
    )
      return page(path)
    if (path === '/api/portfolio') return json(publicSnapshot((await read('portfolio')).state))
    if (path === '/ibad.png' || path === '/Ibad_Ullah_CV.pdf' || path.startsWith('/api/media/'))
      return download(path, id)
    if (path === '/api/session') {
      if (!(await authorized(id))) return json({ configured: !!process.env.BLOB_READ_WRITE_TOKEN })
      return json({ configured: true, snapshot: studioSnapshot((await read('portfolio')).state) })
    }
    check(await authorized(id), 401, 'Sign in to Studio.')
    if (path === '/api/analytics') return json(await analytics())
    if (path === '/api/history') return json((await read('portfolio')).history.map(studioSnapshot))
    if (path === '/api/media') return json((await read('portfolio')).media)
    if (path === '/api/messages') return json(await messages())
    throw new HttpError(404, 'Page not found.')
  }
  check(req.method === 'POST', 405, 'Method not allowed.')
  check(
    req.headers.get('origin') === 'https://www.ibadullah.tech' &&
      url.hostname === 'www.ibadullah.tech',
    403,
    'Use the portfolio website to submit this form.',
  )
  if (path === '/api/visit') {
    await visit(req, id, await bodyOf(req, 512))
    return new Response(null, { status: 204 })
  }
  if (path === '/api/contact/status') return json(await reportDelivery(await bodyOf(req, 1024)))
  if (path === '/api/contact') return json(await receive(await bodyOf(req, 16384)), 201)
  if (path === '/api/logout') return json({ ok: true }, 200, await logout(id))
  if (path === '/api/login') {
    const cookie = await login(await bodyOf(req, 2048), id, false)
    return json(studioSnapshot((await read('portfolio')).state), 200, cookie)
  }
  check(await authorized(id), 401, 'Session expired. Sign in again in another tab and retry.')
  if (path === '/api/media') return json(await upload(req, id), 201)
  const body = await bodyOf(req, path === '/api/save' ? 2 * 1024 * 1024 : 4096)
  if (path === '/api/password') return json({ ok: true }, 200, await login(body, id, true))
  if (path === '/api/save') return json(await save(body))
  if (path === '/api/media/delete') return json(await removeMedia(body?.id))
  if (/^\/api\/messages\/(read|delete|notify|received)$/.test(path))
    return json(await manageMessage(path.split('/').at(-1), body))
  throw new HttpError(404, 'Page not found.')
}

export default {
  async fetch(req) {
    let response
    try {
      response = await route(req)
    } catch (error) {
      if (error instanceof HttpError || error instanceof InboxError)
        response = json({ error: error.message }, error.status)
      else if ([400, 413, 415].includes(error.statusCode))
        response = json({ error: error.message }, error.statusCode)
      else {
        console.error('Studio request failed', error.name, error.code || '')
        response = json({ error: 'The service is unavailable. Please try again.' }, 503)
      }
    }
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.set('X-Frame-Options', 'DENY')
    return response
  },
}
