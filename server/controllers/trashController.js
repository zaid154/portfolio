// Request handlers for trash
import slugify from 'slugify'
import DeletedItem from '../models/deletedItemModel.js'
import Message from '../models/messageModel.js'
import { modelForType, scopeForType } from '../models/contentModel.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/apiError.js'
import { invalidateSite } from '../utils/siteCache.js'
import {
  cleanupUnusedAssets,
  deleteSnapshotAssetsSafely,
  readMediaMap,
  uniqueSlug,
} from '../utils/contentAssets.js'

const SINGLETON_TYPES = new Set([
  'hero',
  'about',
  'contactInfo',
  'resume',
  'seo',
  'siteText',
  'siteSetting',
])

export const listTrash = asyncHandler(async (_req, res) => {
  const items = await DeletedItem.find().sort({ deletedAt: -1 }).limit(200).lean()
  res.json({ success: true, items })
})

export const restoreTrashItem = asyncHandler(async (req, res) => {
  const trash = await DeletedItem.findById(req.params.id)
  if (!trash) throw new ApiError(404, 'Recovery item not found')

  let restored = null

  if (trash.kind === 'message') {
    const snap = trash.snapshot || {}
    restored = await Message.create({
      name: snap.name || 'Anonymous',
      email: snap.email || 'unknown@example.com',
      subject: snap.subject || trash.title || 'Restored message',
      message: snap.message || '',
      status: ['new', 'read', 'archived'].includes(snap.status) ? snap.status : 'read',
      source: snap.source || 'website',
    })
  } else if (trash.kind === 'media-field') {
    const snap = trash.snapshot || {}
    const type = trash.contentType
    const field = trash.field || snap.field
    const model = modelForType(type)
    if (!model || !field) throw new ApiError(400, 'Cannot restore malformed media backup')

    let doc = await model.findById(trash.originalId)
    if (!doc && SINGLETON_TYPES.has(type)) {
      doc = await model.findOne(scopeForType(type))
    }

    if (doc) {
      const nextData = { ...(doc.data || {}), [field]: snap.url || '' }
      if (type === 'resume' && snap.label && !nextData.label) {
        nextData.label = snap.label
      }
      const nextMedia = readMediaMap(doc.media)
      if (snap.mediaAsset?.publicId) {
        nextMedia[field] = snap.mediaAsset
      }
      const prevDoc = doc.toObject()
      doc.data = nextData
      doc.media = nextMedia
      await doc.save()
      await cleanupUnusedAssets(prevDoc, nextData, nextMedia)
      restored = doc
    } else if (SINGLETON_TYPES.has(type)) {
      const baseTitle = type === 'resume' ? 'Resume' : trash.title || 'Restored'
      const slug = await uniqueSlug(model, slugify(baseTitle, { lower: true, strict: true }), scopeForType(type))
      restored = await model.create({
        ...scopeForType(type),
        type,
        title: baseTitle,
        slug,
        status: 'published',
        order: 1,
        data: {
          [field]: snap.url || '',
          ...(type === 'resume' ? { label: snap.label || 'Download Resume' } : {}),
        },
        media: snap.mediaAsset?.publicId ? { [field]: snap.mediaAsset } : {},
      })
    } else {
      throw new ApiError(404, 'Original entry no longer exists — restore the entry first.')
    }
    await invalidateSite()
  } else {
    const snap = trash.snapshot || {}
    const type = trash.contentType || snap.type
    const model = modelForType(type)
    if (!model) throw new ApiError(400, `Unsupported content type: ${type}`)

    const existingSingleton = SINGLETON_TYPES.has(type) ? await model.findOne(scopeForType(type)) : null
    if (existingSingleton) {
      const prevDoc = existingSingleton.toObject()
      const nextTitle = snap.title || existingSingleton.title
      const nextData = snap.data || {}
      const nextMedia = readMediaMap(snap.media)
      existingSingleton.title = nextTitle
      existingSingleton.status = snap.status || 'published'
      existingSingleton.order = snap.order ?? existingSingleton.order
      existingSingleton.featured = Boolean(snap.featured)
      existingSingleton.data = nextData
      existingSingleton.media = nextMedia
      await existingSingleton.save()
      await cleanupUnusedAssets(prevDoc, nextData, nextMedia)
      restored = existingSingleton
    } else {
      const baseTitle = snap.title || trash.title || 'Restored item'
      const baseSlug = snap.slug || slugify(baseTitle, { lower: true, strict: true })
      const slug = await uniqueSlug(model, baseSlug, scopeForType(type))
      restored = await model.create({
        ...scopeForType(type),
        type,
        title: baseTitle,
        slug,
        status: snap.status || 'published',
        order: Number(snap.order ?? 0),
        featured: Boolean(snap.featured),
        data: snap.data || {},
        media: snap.media || {},
      })
    }
    await invalidateSite()
  }

  await DeletedItem.findByIdAndDelete(trash._id)
  res.json({ success: true, kind: trash.kind, restored })
})

function toAssetSnapshot(trash) {
  if (trash.kind === 'media-field') {
    const field = trash.field || 'url'
    return {
      data: trash.snapshot?.url ? { [field]: trash.snapshot.url } : {},
      media: trash.snapshot?.mediaAsset ? { [field]: trash.snapshot.mediaAsset } : {},
    }
  }
  return trash.snapshot || {}
}

export const permanentlyDeleteTrashItem = asyncHandler(async (req, res) => {
  const trash = await DeletedItem.findById(req.params.id)
  if (!trash) throw new ApiError(404, 'Recovery item not found')

  await DeletedItem.findByIdAndDelete(trash._id)
  await deleteSnapshotAssetsSafely(toAssetSnapshot(trash))
  res.json({ success: true })
})

export const emptyTrash = asyncHandler(async (_req, res) => {
  const items = await DeletedItem.find().lean()
  if (!items.length) return res.json({ success: true, purged: 0 })

  const assetContainers = items.map(toAssetSnapshot)
  await DeletedItem.deleteMany({})
  await deleteSnapshotAssetsSafely(assetContainers)
  res.json({ success: true, purged: items.length })
})
