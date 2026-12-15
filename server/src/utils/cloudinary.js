import crypto from 'crypto'
import path from 'path'
import { v2 as cloudinary } from 'cloudinary'
import { env } from '../config/env.js'
import { ApiError } from './apiError.js'

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
})

export const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
])

export const DOC_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])
const DOC_EXTS = new Set(['.pdf', '.doc', '.docx'])

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export const MAX_DOC_BYTES = 10 * 1024 * 1024

function matchesBytes(buf, bytes, offset = 0) {
  if (!Buffer.isBuffer(buf) || buf.length < offset + bytes.length) return false
  for (let i = 0; i < bytes.length; i += 1) {
    if (buf[offset + i] !== bytes[i]) return false
  }
  return true
}

function sniffKind(buffer, mimetype, originalname = '') {
  const ext = path.extname(String(originalname || '')).toLowerCase()
  const mime = String(mimetype || '').toLowerCase()

  // Raster images (reject SVG / HTML / unknown binary disguises cleanly).
  const isJpg = matchesBytes(buffer, [0xff, 0xd8, 0xff])
  const isPng = matchesBytes(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const isGif = matchesBytes(buffer, [0x47, 0x49, 0x46, 0x38])
  const isWebp =
    matchesBytes(buffer, [0x52, 0x49, 0x46, 0x46]) &&
    matchesBytes(buffer, [0x57, 0x45, 0x42, 0x50], 8)

  if (isJpg || isPng || isGif || isWebp) {
    if (mime && !IMAGE_MIME_TYPES.has(mime)) {
      throw new ApiError(400, 'Unsupported image MIME type.')
    }
    const format = isPng ? 'png' : isWebp ? 'webp' : isGif ? 'gif' : 'jpg'
    return { kind: 'image', resourceType: 'image', ext: format }
  }

  // PDF (%PDF- header within first 16 bytes)
  const headAscii = buffer.subarray(0, 16).toString('latin1')
  if (headAscii.includes('%PDF-')) {
    if (mime && mime !== 'application/pdf' && mime !== 'application/octet-stream') {
      throw new ApiError(400, 'Invalid MIME type for PDF file.')
    }
    return { kind: 'resume', resourceType: 'raw', ext: 'pdf' }
  }

  // DOCX (ZIP PK\x03\x04)
  if (matchesBytes(buffer, [0x50, 0x4b, 0x03, 0x04]) && (ext === '.docx' || mime.includes('wordprocessingml'))) {
    return { kind: 'resume', resourceType: 'raw', ext: 'docx' }
  }

  // Legacy DOC (OLE Compound Document)
  if (
    matchesBytes(buffer, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]) &&
    (ext === '.doc' || mime === 'application/msword')
  ) {
    return { kind: 'resume', resourceType: 'raw', ext: 'doc' }
  }

  throw new ApiError(
    400,
    'Unsupported or invalid file content. Only raster images (JPG, PNG, WEBP, GIF) and documents (PDF, DOC, DOCX) are allowed.'
  )
}

function buildPublicIdSlug(originalname = 'upload', ext = '') {
  const stem = path
    .basename(String(originalname || 'upload'), path.extname(String(originalname || '')))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'asset'
  const suffix = crypto.randomBytes(4).toString('hex')
  return ext ? `${stem}-${suffix}.${ext}` : `${stem}-${suffix}`
}

export function isSupportedMimeOrExt(mimetype = '', originalname = '') {
  const mime = String(mimetype || '').toLowerCase()
  const ext = path.extname(String(originalname || '')).toLowerCase()
  return (
    IMAGE_MIME_TYPES.has(mime) ||
    DOC_MIME_TYPES.has(mime) ||
    IMAGE_EXTS.has(ext) ||
    DOC_EXTS.has(ext)
  )
}

export async function uploadBufferToCloudinary(buffer, { mimetype = '', originalname = '', category = '' } = {}) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new ApiError(400, 'Empty file upload')
  }

  const detected = sniffKind(buffer, mimetype, originalname)
  const maxBytes = detected.kind === 'resume' ? MAX_DOC_BYTES : MAX_IMAGE_BYTES
  if (buffer.length > maxBytes) {
    throw new ApiError(
      400,
      `File exceeds limit (max ${Math.round(maxBytes / (1024 * 1024))}MB for ${detected.kind === 'resume' ? 'documents' : 'images'}).`
    )
  }

  const baseFolder = String(env.cloudinary.folder || 'portfolio-cms').replace(/\/+$/g, '')
  const isDoc = detected.kind === 'resume' || category === 'resume'
  const folder = `${baseFolder}/${isDoc && detected.resourceType === 'raw' ? 'resumes' : 'images'}`

  const options =
    detected.resourceType === 'raw'
      ? {
          folder,
          resource_type: 'raw',
          access_mode: 'public',
          public_id: buildPublicIdSlug(originalname, detected.ext),
          overwrite: false,
        }
      : {
          folder,
          resource_type: 'image',
          public_id: buildPublicIdSlug(originalname),
          quality: 'auto',
          fetch_format: 'auto',
          overwrite: false,
        }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, uploaded) => {
      if (err) return reject(new ApiError(502, err.message || 'Cloudinary upload failed'))
      if (!uploaded?.secure_url) return reject(new ApiError(502, 'Cloudinary returned no secure_url'))
      resolve(uploaded)
    })
    stream.end(buffer)
  })

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type || detected.resourceType,
    format: result.format || detected.ext,
    bytes: result.bytes || buffer.length,
    originalName: originalname,
    type: mimetype,
  }
}

export async function deleteFromCloudinary(publicId, resourceType = 'image') {
  if (!publicId || typeof publicId !== 'string') return null
  const cleanId = publicId.trim()
  if (!cleanId) return null

  const normalizedType = ['image', 'raw', 'video'].includes(resourceType) ? resourceType : 'image'
  const res = await cloudinary.uploader.destroy(cleanId, {
    resource_type: normalizedType,
    invalidate: true,
  })
  return res
}

/**
 * Fallback extractor for legacy Cloudinary delivery URLs that did not persist
 * `publicId` separately in `doc.media`.
 */
export function extractCloudinaryMeta(url) {
  if (!url || typeof url !== 'string') return null
  try {
    const parsed = new URL(url.trim())
    if (!/^res\.cloudinary\.com$/i.test(parsed.hostname)) return null
    const match = /^\/[^/]+\/(image|raw|video)\/upload\/(.+)$/i.exec(parsed.pathname)
    if (!match) return null

    const resourceType = match[1].toLowerCase()
    const segments = match[2].split('/').filter(Boolean)

    // Drop leading transformation segment(s) or version segment (`v123456`).
    let idx = 0
    while (idx < segments.length && /^[a-z]{1,3}_[^,/]+(?:,[a-z]{1,3}_[^,/]+)*$/i.test(segments[idx])) {
      idx += 1
    }
    if (idx < segments.length && /^v\d+$/i.test(segments[idx])) {
      idx += 1
    }
    const remainder = segments.slice(idx).join('/')
    if (!remainder) return null

    // Cloudinary `raw` public_ids include the extension; `image`/`video` do not.
    const publicId =
      resourceType === 'raw' ? remainder : remainder.replace(/\.[a-z0-9]{1,8}$/i, '')

    return publicId ? { url: url.trim(), publicId, resourceType } : null
  } catch {
    return null
  }
}

export { cloudinary }
