// Request handlers for content
import slugify from 'slugify'
import DeletedItem from '../models/deletedItemModel.js'
import {
  modelForType,
  isKnownType,
  scopeForType,
  allModels,
  findAcrossModels,
} from '../models/contentModel.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/apiError.js'
import { invalidateSite } from '../utils/siteCache.js'
import {
  cleanupUnusedAssets,
  deleteSnapshotAssetsSafely,
  readMediaMap,
  uniqueSlug,
} from '../utils/contentAssets.js'
import { extractCloudinaryMeta } from '../utils/cloudinary.js'

function summarizeContent(doc) {
  const d = doc?.data || {}
  return String(
    d.url || d.role || d.company || d.institution || d.platform || d.issuer || d.email || ''
  ).slice(0, 180)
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
  await invalidateSite()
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
    returnDocument: 'after',
    runValidators: true,
  })

  if (payload.data !== undefined || payload.media !== undefined) {
    await cleanupUnusedAssets(doc, payload.data, payload.media)
  }

  await invalidateSite()
  res.json({ success: true, item })
})

export const deleteContent = asyncHandler(async (req, res) => {
  const found = await findAcrossModels(req.params.id)
  if (!found) throw new ApiError(404, 'Content item not found')
  const { model, doc } = found

  if (req.query.permanent === 'true') {
    await model.findByIdAndDelete(doc._id)
    await deleteSnapshotAssetsSafely(doc)
    await invalidateSite()
    return res.json({ success: true, permanent: true })
  }

  const trashItem = await DeletedItem.create({
    kind: 'content',
    originalId: doc._id,
    contentType: doc.type,
    title: doc.title || doc.data?.name || 'Untitled',
    summary: summarizeContent(doc),
    snapshot: {
      type: doc.type,
      title: doc.title,
      slug: doc.slug,
      status: doc.status,
      order: doc.order,
      featured: doc.featured,
      data: doc.data || {},
      media: readMediaMap(doc.media),
    },
  })

  await model.findByIdAndDelete(doc._id)
  await invalidateSite()
  res.json({ success: true, trashItem })
})

/**
 * Safely detach a saved file/URL field (such as the uploaded Resume PDF or an
 * entry image) into Recovery Trash instead of immediately purging its asset
 * on Cloudinary, allowing 1-click Undo / Restore before permanent deletion.
 */
export const detachContentMedia = asyncHandler(async (req, res) => {
  const found = await findAcrossModels(req.params.id)
  if (!found) throw new ApiError(404, 'Content item not found')
  const { model, doc } = found
  const { field } = req.body

  const currentUrl = String(doc.data?.[field] || '').trim()
  const storedMap = readMediaMap(doc.media)
  const storedAsset = storedMap[field] || extractCloudinaryMeta(currentUrl)

  if (!currentUrl && !storedAsset?.publicId) {
    throw new ApiError(400, `No attached file found in "${field}".`)
  }

  const trashItem = await DeletedItem.create({
    kind: 'media-field',
    originalId: doc._id,
    contentType: doc.type,
    field,
    title:
      doc.type === 'resume'
        ? doc.data?.label || 'Resume PDF'
        : `${doc.title || doc.type} (${field})`,
    summary: currentUrl || storedAsset?.url || '',
    snapshot: {
      field,
      url: currentUrl || storedAsset?.url || '',
      label: doc.data?.label || '',
      mediaAsset: storedAsset?.publicId ? storedAsset : null,
    },
  })

  const nextData = { ...(doc.data || {}), [field]: '' }
  const nextMedia = { ...storedMap }
  delete nextMedia[field]

  const item = await model.findByIdAndUpdate(
    doc._id,
    { data: nextData, media: nextMedia },
    { returnDocument: 'after', runValidators: true }
  )

  await invalidateSite()
  res.json({ success: true, item, trashItem })
})
