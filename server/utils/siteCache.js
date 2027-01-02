import crypto from 'crypto'
import SiteMeta from '../models/siteMetaModel.js'

/**
 * Process-local site payload cache backed by a lightweight MongoDB watermark.
 *
 * Why the DB watermark matters:
 * The local dev API, Render production API, and CLI `seed.js` all write to the
 * SAME MongoDB database, while each Node process has its own RAM. Without a
 * shared watermark, an edit saved on localhost (or re-seeded from CLI) stayed
 * invisible on Render for the full TTL.
 *
 * Reading ONE primary-key doc (`_id: 'site_version'`) throttled to at most once
 * every 2 seconds keeps burst protection and cold-start single-flight intact
 * while propagating cross-server CMS updates almost instantaneously.
 */

const SITE_CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes safety ceiling
const WATERMARK_CHECK_MS = 2 * 1000 // 2 seconds DB watermark check throttle
const WATERMARK_ID = 'site_version'

// { site, json, etag, builtAt, checkedAt, dbVersion }
let cached = null
let inFlight = null
let generation = 0

async function readDbVersion() {
  try {
    const doc = await SiteMeta.findById(WATERMARK_ID, 'version').lean()
    return typeof doc?.version === 'number' ? doc.version : 0
  } catch {
    return null
  }
}

function buildEntry(site, dbVersion) {
  const now = Date.now()
  const json = JSON.stringify({ success: true, generatedAt: now, site })
  const etag = `"${crypto.createHash('sha1').update(json).digest('hex')}"`
  return { site, json, etag, builtAt: now, checkedAt: now, dbVersion }
}

/**
 * Return the cached site entry when fresh AND aligned with MongoDB's watermark,
 * rebuilding with `builder()` (single-flight) whenever invalidated or expired.
 */
export async function getCachedSite(builder) {
  const now = Date.now()
  if (cached && now - cached.builtAt < SITE_CACHE_TTL_MS) {
    if (now - cached.checkedAt < WATERMARK_CHECK_MS) {
      return cached
    }
    const dbVersion = await readDbVersion()
    if (dbVersion === null || dbVersion === cached.dbVersion) {
      cached.checkedAt = Date.now()
      return cached
    }
    // Another server or seed script bumped MongoDB -> force immediate rebuild.
    cached = null
  }

  if (inFlight) return inFlight

  const startedAt = generation
  inFlight = (async () => {
    const [dbVersion, site] = await Promise.all([readDbVersion(), builder()])
    const entry = buildEntry(site, dbVersion)
    if (generation === startedAt) cached = entry
    return entry
  })().finally(() => {
    inFlight = null
  })

  return inFlight
}

/**
 * Clear local RAM cache AND bump MongoDB's shared watermark so every running
 * backend instance (localhost or Render) rebuilds on the very next request.
 */
export async function invalidateSite() {
  cached = null
  generation += 1
  try {
    await SiteMeta.findByIdAndUpdate(
      WATERMARK_ID,
      { $inc: { version: 1 } },
      { upsert: true, returnDocument: 'after' }
    )
  } catch {
    // Non-fatal if called during shutdown/disconnected state; local cache is already cleared.
  }
}
