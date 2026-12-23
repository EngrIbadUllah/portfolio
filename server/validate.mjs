const types = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['application/pdf', 'pdf'],
])
const validId = /^[a-f0-9]{32}\.(jpg|png|webp|pdf)$/
const pngMagic = Buffer.from('89504e470d0a1a0a', 'hex')
const pngEnd = Buffer.from('0000000049454e44ae426082', 'hex')

function invalid(statusCode, message) {
  throw Object.assign(new Error(message), { statusCode })
}

// Names are display metadata only. Every disk path is based on a generated ID.
function displayName(header, extension) {
  const fallback = extension === 'pdf' ? 'CV.pdf' : 'Photo.' + extension
  if (!header) return fallback
  let name
  try {
    name = decodeURIComponent(header)
  } catch {
    invalid(400, 'Please rename this file and try again.')
  }
  name = name
    .split(/[\\/]/)
    .at(-1)
    .replace(/[\p{Cc}\p{Cf}<>:"|?*]/gu, '')
    .trim()
  if (!name || /^\.+$/.test(name)) return fallback
  if (name.length > 255) invalid(400, 'Please shorten the file name and try again.')
  if (extension === 'jpg' && /\.jpeg$/i.test(name)) return name
  return name.toLowerCase().endsWith('.' + extension) ? name : name + '.' + extension
}

function jpegSize(bytes) {
  if (
    bytes.length < 16 ||
    bytes.readUInt16BE(0) !== 0xffd8 ||
    bytes.readUInt16BE(bytes.length - 2) !== 0xffd9
  )
    return
  // Walk marker segments so APP and EXIF data never supply false frame dimensions.
  let at = 2,
    dimensions
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    while (bytes[at] === 0xff) at++
    const marker = bytes[at++]
    if (at + 2 > bytes.length || marker === 0xd9) return
    const size = bytes.readUInt16BE(at)
    if (size < 2 || at + size > bytes.length) return
    if (marker === 0xda) return dimensions
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      if (size < 8 || dimensions) return
      dimensions = [bytes.readUInt16BE(at + 5), bytes.readUInt16BE(at + 3)]
    }
    at += size
  }
}

function webpSize(bytes) {
  if (
    bytes.length < 25 ||
    bytes.toString('latin1', 0, 4) !== 'RIFF' ||
    bytes.toString('latin1', 8, 12) !== 'WEBP' ||
    bytes.readUInt32LE(4) !== bytes.length - 8 ||
    bytes.readUInt32LE(16) > bytes.length - 20
  )
    return
  const kind = bytes.toString('latin1', 12, 16)
  if (kind === 'VP8L' && bytes[20] === 0x2f) {
    const bits = bytes.readUInt32LE(21)
    return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]
  }
  if (bytes.length <= 30) return
  if (kind === 'VP8 ' && bytes.readUIntBE(23, 3) === 0x9d012a)
    return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
  if (kind === 'VP8X' && bytes.readUInt32LE(16) === 10)
    return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
}

// Header, trailer and dimension checks only. The server never executes or decodes uploads.
function validate(bytes, extension) {
  if (extension === 'pdf') {
    if (
      !/^%PDF-\d\.\d/.test(bytes.toString('latin1', 0, 8)) ||
      !/%%EOF\s*$/.test(bytes.subarray(-1024).toString('latin1'))
    )
      invalid(415, 'Please choose a complete PDF for your CV.')
    return
  }
  let size
  if (
    extension === 'png' &&
    bytes.length >= 57 &&
    bytes.subarray(0, 8).equals(pngMagic) &&
    bytes.readUInt32BE(8) === 13 &&
    bytes.toString('latin1', 12, 16) === 'IHDR' &&
    bytes.subarray(-12).equals(pngEnd)
  ) {
    size = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
  }
  if (extension === 'jpg') size = jpegSize(bytes)
  if (extension === 'webp') size = webpSize(bytes)
  const [width, height] = size ?? []
  if (!width || !height)
    invalid(415, 'This image is incomplete or does not match the selected file type.')
  if (Math.max(width, height) > 12_000 || width * height > 50_000_000)
    invalid(413, 'Resize the image to at most 12,000 pixels per side and 50 megapixels in total.')
}

export { types, validate, displayName, validId }
