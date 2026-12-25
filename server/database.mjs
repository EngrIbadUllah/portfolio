import { get, put, del, BlobPreconditionFailedError } from '@vercel/blob'
import { setTimeout as delay } from 'node:timers/promises'

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
export function check(test, status, message) {
  if (!test) throw new HttpError(status, message)
}

// Keep the document collections independent. Content, its version history and
// attachment references share a transaction. Public requests never load the inbox.
const readOptions = { access: 'private', useCache: false }
const createOptions = { access: 'private', addRandomSuffix: false, allowOverwrite: false }
export const files = {
  read: (name) => get(name, readOptions),
  write: (name, data, contentType) => put(name, data, { ...createOptions, contentType }),
  remove: (name) => del(name),
}
// Compressed origin responses carry W/"..." while the Blob write API expects
// the underlying quoted version. Keep the exact version from the same read.
export function versionTag(tag) {
  return tag.startsWith('W/"') ? tag.slice(2) : tag
}
export const records = {
  async read(collection) {
    const result = await files.read('records/' + collection + '.json')
    if (!result && collection === 'analytics') return { value: { days: [] }, etag: null }
    check(
      result?.statusCode === 200 && result.blob.etag,
      503,
      'Storage is not ready. Please try again.',
    )
    return { etag: versionTag(result.blob.etag), value: await new Response(result.stream).json() }
  },
  async replace(collection, value, etag) {
    if (!etag && collection === 'analytics') {
      // First view creates the optional record. A concurrent winner triggers the normal retry.
      try {
        await files.write('records/analytics.json', JSON.stringify(value), 'application/json')
      } catch (error) {
        if ((await records.read('analytics')).etag) throw new BlobPreconditionFailedError()
        throw error
      }
      return
    }
    if (!etag) throw new Error('Missing version')
    await put('records/' + collection + '.json', JSON.stringify(value), {
      access: 'private',
      addRandomSuffix: false,
      contentType: 'application/json',
      allowOverwrite: true,
      ifMatch: etag,
    })
  },
}
export async function read(name) {
  return (await records.read(name)).value
}

// A concurrent write re-runs the validation on the latest version. Never perform
// actions like sending email in an update callback.
export async function update(collection, apply) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const { value, etag } = await records.read(collection)
    const result = apply(value)
    try {
      await records.replace(collection, value, etag)
      return result
    } catch (e) {
      if (!(e instanceof BlobPreconditionFailedError)) throw e
      await delay(25 * (attempt + 1) + Math.random() * 65)
    }
  }
  throw new HttpError(409, 'The site was updated at the same time. Refresh and retry.')
}
