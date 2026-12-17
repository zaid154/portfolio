import { allModels } from '../models/contentModels.js'
import { deleteFromCloudinary, extractCloudinaryMeta } from './cloudinary.js'

export const MEDIA_DATA_FIELDS = ['image', 'coverImage', 'avatar', 'logoImage', 'url']

export function readMediaMap(media) {
  if (!media) return {}
  return media instanceof Map ? Object.fromEntries(media.entries()) : { ...media }
}

export function collectAssets(doc) {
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

export async function cleanupUnusedAssets(prevDoc, nextData, nextMedia) {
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

async function getActiveAssetRefs() {
  const docsList = await Promise.all(allModels().map((m) => m.find({}, 'data media').lean()))
  const activePublicIds = new Set()
  const activeUrls = new Set()

  for (const doc of docsList.flat()) {
    for (const asset of collectAssets(doc).values()) {
      if (asset.publicId) activePublicIds.add(asset.publicId)
      if (asset.url) activeUrls.add(asset.url.trim())
    }
  }
  return { activePublicIds, activeUrls }
}

/**
 * Destroy Cloudinary assets associated with deleted snapshot(s) only when they
 * are no longer referenced by any active live content document.
 */
export async function deleteSnapshotAssetsSafely(snapshots) {
  const list = Array.isArray(snapshots) ? snapshots : [snapshots]
  const candidates = new Map()

  for (const snap of list) {
    for (const asset of collectAssets(snap).values()) {
      if (asset.publicId && !candidates.has(asset.publicId)) {
        candidates.set(asset.publicId, asset)
      }
    }
  }
  if (!candidates.size) return

  const { activePublicIds, activeUrls } = await getActiveAssetRefs()
  const deletions = []
  for (const asset of candidates.values()) {
    if (activePublicIds.has(asset.publicId)) continue
    if (asset.url && activeUrls.has(asset.url.trim())) continue
    deletions.push(deleteFromCloudinary(asset.publicId, asset.resourceType).catch(() => null))
  }
  if (deletions.length) await Promise.allSettled(deletions)
}

// Generate a slug that doesn't collide within the given scope (whole collection
// for standalone types, or {type} within the shared collection).
export async function uniqueSlug(model, base, scope, excludeId) {
  const root = (base && base.trim()) || 'item'
  let slug = root
  let n = 2
  // eslint-disable-next-line no-await-in-loop
  while (await model.exists({ ...scope, slug, _id: { $ne: excludeId || null } })) {
    slug = `${root}-${n++}`
  }
  return slug
}
