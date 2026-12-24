import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { types, validate, displayName, validId } from './validate.mjs'
import { files, check, read, update } from './database.mjs'
import { namedMedia, publicSnapshot } from './content.mjs'
import { authorized } from './auth.mjs'
const megabyte = 1024 * 1024
const chunk = 3 * megabyte
async function part(key) {
  const record = await files.read(key)
  check(record?.stream, 400, 'One part of this file is missing. Retry the upload.')
  return Buffer.from(await new Response(record.stream).arrayBuffer())
}

export async function upload(request, sessionId) {
  const get = (name) => request.headers.get(name)
  const type = get('content-type')
  const ext = types.get(type)
  check(ext, 415, 'Choose a JPEG, PNG, WebP or PDF file.')
  const name = displayName(get('x-file-name'), ext)
  const limit = (ext === 'pdf' ? 12 : 8) * megabyte
  const count = Number(get('x-parts') ?? 1),
    index = Number(get('x-part') ?? 0)
  const batch = get('x-upload-id')
  check(
    Number.isInteger(count) &&
      count >= 1 &&
      count <= Math.ceil(limit / chunk) &&
      Number.isInteger(index) &&
      index >= 0 &&
      index < count,
    400,
    'Invalid file part.',
  )
  check(count === 1 || /^[a-f0-9-]{36}$/.test(batch), 400, 'Invalid upload ID.')
  const body = Buffer.from(await request.arrayBuffer())
  check(
    body.length && body.length <= chunk && index * chunk + body.length <= limit,
    413,
    'Check the upload size.',
  )
  const prefix = 'parts/' + sessionId + '/' + batch + '/'
  if (index < count - 1) {
    check(body.length === chunk, 400, 'Incomplete file part.')
    await files.write(prefix + index, body, 'application/octet-stream')
    return { ok: true }
  }
  const keys = Array.from({ length: index }, (_, i) => prefix + i)
  try {
    const chunks = await Promise.all(keys.map(part))
    const bytes = Buffer.concat([...chunks, body])
    check(bytes.length <= limit, 413, 'This file is too large.')
    validate(bytes, ext)
    const id = randomBytes(16).toString('hex') + '.' + ext
    const item = { id, name, type, size: bytes.length, createdAt: new Date().toISOString() }
    await files.write('media/' + id, bytes, type)
    await update('portfolio', (doc) => {
      doc.media.unshift(item)
    })
    return item
  } finally {
    if (keys.length) await files.remove(keys).catch(() => {})
  }
}
export async function removeMedia(id) {
  check(typeof id === 'string' && validId.test(id), 400, 'Invalid media ID.')
  await update('portfolio', (doc) => {
    check(
      !namedMedia(doc.state.content).has(id),
      409,
      'Replace this asset and save before deleting it.',
    )
    check(
      doc.media.some((m) => m.id === id),
      404,
      'File not found.',
    )
    doc.media = doc.media.filter((m) => m.id !== id)
  })
  await files.remove('media/' + id)
  return { ok: true }
}
export async function download(path, sessionId) {
  const { state, media } = await read('portfolio')
  const { content } = publicSnapshot(state)
  let id = path.slice('/api/media/'.length)
  let type, stream, filename
  if (path === '/ibad.png' || path === '/Ibad_Ullah_CV.pdf') {
    const photo = path === '/ibad.png'
    check(photo ? content.portraitVisible : content.cvVisible, 404, 'File not found.')
    id = photo ? content.portrait : content.cv
    if (!id) {
      type = photo ? 'image/png' : 'application/pdf'
      stream = await readFile(process.cwd() + '/server/builtin' + path)
    }
  }
  if (!stream) {
    check(
      validId.test(id) && (namedMedia(content).has(id) || (await authorized(sessionId))),
      404,
      'File not found.',
    )
    const file = media.find((m) => m.id === id)
    type = file?.type
    filename = file?.name
    check(type, 404, 'File not found.')
    stream = (await files.read('media/' + id))?.stream
    check(stream, 404, 'File not found.')
  }
  return new Response(stream, {
    headers: {
      'Content-Type': type,
      'Content-Disposition':
        type !== 'application/pdf'
          ? 'inline'
          : !id || id === content.cv
            ? 'attachment; filename="Ibad_Ullah_CV.pdf"'
            : 'attachment; filename="Document.pdf"; filename*=UTF-8\'\'' +
              encodeURIComponent(filename || 'Document.pdf').replace(
                /['()*]/g,
                (v) => '%' + v.charCodeAt(0).toString(16),
              ),
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  })
}
