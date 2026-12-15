import slugify from 'slugify'
import {
  modelForType,
  isKnownType,
  scopeForType,
  allModels,
  findAcrossModels,
} from '../models/contentModels.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/apiError.js'
import { invalidateSite } from '../utils/siteCache.js'
import { deleteFromCloudinary, extractCloudinaryMeta } from '../utils/cloudinary.js'

const MEDIA_DATA_FIELDS = ['image', 'coverImage', 'avatar', 'logoImage', 'url']

function readMediaMap(media) {
  if (!media) return {}
  return media instanceof Map ? Object.fromEntries(media.entries()) : { ...media }
}

function collectAssets(doc) {
  const assets = new Map() // publicId -> { publicId, resourceType, url }
  const storedMedia = readMediaMap(doc?.media)
  for (const asset of Object.values(storedMedia)) {
    if (asset?.publicId) {
      assets.set(asset.publicId, {
        publicId: asset.publicId,
        resourceType: asset.resourceType || 'image',
        url: asset.url,
      })
    }
  }
  const data = doc?.data || {}
  for (const field of MEDIA_DATA_FIELDS) {
    const val = data[field]
    const parsed = extractCloudinaryMeta(val)
    if (parsed && !assets.has(parsed.publicId)) {
      assets.set(parsed.publicId, parsed)
    }
  }
  return assets
}

async function cleanupUnusedAssets(prevDoc, nextData, nextMedia) {
  const oldAssets = collectAssets(prevDoc)
  if (!oldAssets.size) return

  const keptUrls = new Set()
  const keptPublicIds = new Set()
  const mergedData = nextData !== undefined ? nextData : prevDoc.data || {}
  const mergedMedia = nextMedia !== undefined ? readMediaMap(nextMedia) : readMediaMap(prevDoc.media)

  for (const field of MEDIA_DATA_FIELDS) {
    if (typeof mergedData[field] === 'string' && mergedData[field].trim()) {
      const url = mergedData[field].trim()
      keptUrls.add(url)
      const parsed = extractCloudinaryMeta(url)
      if (parsed) keptPublicIds.add(parsed.publicId)
    }
  }
  for (const asset of Object.values(mergedMedia)) {
    if (asset?.publicId) keptPublicIds.add(asset.publicId)
    if (asset?.url) keptUrls.add(asset.url.trim())
  }

  const deletions = []
  for (const asset of oldAssets.values()) {
    if (!keptPublicIds.has(asset.publicId) && (!asset.url || !keptUrls.has(asset.url))) {
      deletions.push(deleteFromCloudinary(asset.publicId, asset.resourceType).catch(() => null))
    }
  }
  if (deletions.length) await Promise.allSettled(deletions)
}

async function deleteAllDocumentAssets(doc) {
  const assets = collectAssets(doc)
  if (!assets.size) return
  await Promise.allSettled(
    Array.from(assets.values()).map((asset) =>
      deleteFromCloudinary(asset.publicId, asset.resourceType).catch(() => null)
    )
  )
}

// Generate a slug that doesn't collide within the given scope (whole collection
// for standalone types, or {type} within the shared collection).
async function uniqueSlug(model, base, scope, excludeId) {
  const root = (base && base.trim()) || 'item'
  let slug = root
  let n = 2
  // eslint-disable-next-line no-await-in-loop
  while (await model.exists({ ...scope, slug, _id: { $ne: excludeId || null } })) {
    slug = `${root}-${n++}`
  }
  return slug
}

export const listContent = asyncHandler(async (req, res) => {
  if (req.query.type) {
    if (!isKnownType(req.query.type)) return res.json({ success: true, items: [] })
    const items = await modelForType(req.query.type)
      .find(scopeForType(req.query.type))
      .sort({ order: 1, createdAt: -1 })
      .limit(500)
      .lean()
    return res.json({ success: true, items })
  }
  // No type filter → the admin dashboard fetches everything at once and groups
  // it client-side, so union every underlying collection into one list.
  const groups = await Promise.all(allModels().map((m) => m.find().limit(500).lean()))
  const items = groups.flat().sort((a, b) => {
    if (a.type !== b.type) return a.type < b.type ? -1 : 1
    if (a.order !== b.order) return a.order - b.order
    return b.createdAt - a.createdAt
  })
  res.json({ success: true, items })
})

export const createContent = asyncHandler(async (req, res) => {
  const { type, title, status, order, featured, data, media } = req.body
  const model = modelForType(type)
  if (!model) throw new ApiError(400, `Unknown content type: ${type}`)
  const base = req.body.slug || slugify(title, { lower: true, strict: true })
  const slug = await uniqueSlug(model, base, scopeForType(type))
  const item = await model.create({
    ...scopeForType(type),
    type,
    title,
    slug,
    status,
    order,
    featured,
    data: data || {},
    ...(media ? { media } : {}),
  })
  invalidateSite()
  res.status(201).json({ success: true, item })
})

export const updateContent = asyncHandler(async (req, res) => {
  const found = await findAcrossModels(req.params.id)
  if (!found) throw new ApiError(404, 'Content item not found')
  const { model, doc } = found

  const payload = {}
  for (const key of ['title', 'slug', 'status', 'order', 'featured', 'data', 'media']) {
    if (req.body[key] !== undefined) payload[key] = req.body[key]
  }
  if ((payload.title && !payload.slug) || payload.slug) {
    const base = payload.slug || slugify(payload.title || doc.title, { lower: true, strict: true })
    payload.slug = await uniqueSlug(model, base, scopeForType(doc.type), doc._id)
  }

  const item = await model.findByIdAndUpdate(doc._id, payload, {
    new: true,
    runValidators: true,
  })

  if (payload.data !== undefined || payload.media !== undefined) {
    await cleanupUnusedAssets(doc, payload.data, payload.media)
  }

  invalidateSite()
  res.json({ success: true, item })
})

export const deleteContent = asyncHandler(async (req, res) => {
  const found = await findAcrossModels(req.params.id)
  if (!found) throw new ApiError(404, 'Content item not found')
  await found.model.findByIdAndDelete(found.doc._id)
  await deleteAllDocumentAssets(found.doc)
  invalidateSite()
  res.json({ success: true })
})
