import { env } from './env.js'

const clientAllowList = env.clientUrl
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean)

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

  const isLocalhost = host === 'localhost' || host === '127.0.0.1' || host === '::1'
  if (env.nodeEnv !== 'production' && isLocalhost) return true

  const normalized = origin.replace(/\/$/, '')
  return clientAllowList.includes(normalized) || (clientPreviewRe ? clientPreviewRe.test(host) : false)
}

/** Express CORS origin callback (allows same-origin/no-Origin health checks & allowed browsers). */
export function corsOrigin(origin, callback) {
  if (!origin) return callback(null, true)
  if (isAllowedOrigin(origin)) return callback(null, true)
  return callback(new Error('Origin not allowed by CORS'))
}
