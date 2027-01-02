import { DEFAULT_PROD_CLIENT_URL, env } from './env.js'
import { ApiError } from '../utils/apiError.js'

const LOCAL_HOST_RE = /^(localhost|127\.0\.0\.1|::1)$/i

function buildAllowList() {
  const entries = env.clientUrl
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean)

  const set = new Set()
  for (const origin of entries) {
    // Drop accidental localhost origins pasted from a dev .env onto Render.
    if (env.isRender) {
      try {
        if (LOCAL_HOST_RE.test(new URL(origin).hostname)) continue
      } catch {
        continue
      }
    }
    set.add(origin)
  }

  if (env.isRender) {
    set.add(DEFAULT_PROD_CLIENT_URL)
    if (env.renderExternalUrl) set.add(env.renderExternalUrl)
  }

  return [...set]
}

const clientAllowList = buildAllowList()

let clientPreviewRe = null
try {
  if (env.clientPreviewPattern) clientPreviewRe = new RegExp(env.clientPreviewPattern, 'i')
} catch {
  clientPreviewRe = null
}

/** Check whether an Origin header matches our explicit allow-list (or localhost in dev). */
export function isAllowedOrigin(origin) {
  if (!origin) return false

  let host = ''
  try {
    host = new URL(origin).hostname
  } catch {
    return false
  }

  if (env.nodeEnv !== 'production' && LOCAL_HOST_RE.test(host)) return true

  const normalized = origin.replace(/\/$/, '')
  return clientAllowList.includes(normalized) || (clientPreviewRe ? clientPreviewRe.test(host) : false)
}

/** Express CORS origin callback (allows same-origin/no-Origin health checks & allowed browsers). */
export function corsOrigin(origin, callback) {
  if (!origin) return callback(null, true)
  if (isAllowedOrigin(origin)) return callback(null, true)
  return callback(new ApiError(403, 'Origin not allowed by CORS'))
}
