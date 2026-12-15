const SAFE_PROTOCOLS = new Set(['http:', 'https:'])

/**
 * Sanitize CMS-supplied or external URLs before rendering them in href, src, or window.open.
 * Rejects dangerous protocols such as javascript:, data:, vbscript:, and file:.
 */
export function sanitizeHref(raw, { allowRelative = true, allowMailto = true } = {}) {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''

  // Allow safe in-app hash anchors and single-leading-slash relative paths.
  if (trimmed.startsWith('#')) return trimmed
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }

  // Strip ASCII control chars / tabs / newlines before parsing URL scheme.
  let cleaned = ''
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed.charCodeAt(i) > 31) cleaned += trimmed[i]
  }
  if (!cleaned) return ''

  try {
    const parsed = new URL(cleaned)
    if (SAFE_PROTOCOLS.has(parsed.protocol)) return parsed.href
    if (allowMailto && (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:')) {
      return parsed.href
    }
    return ''
  } catch {
    // Allow plain host URLs only if explicitly prefixed with https://; otherwise reject ambiguous strings.
    return ''
  }
}

export function sanitizeImageSrc(raw) {
  return sanitizeHref(raw, { allowRelative: true, allowMailto: false })
}

export function detectProfilePlatform(raw = '') {
  const clean = sanitizeHref(raw, { allowRelative: false, allowMailto: false })
  if (!clean) return null
  try {
    const host = new URL(clean).hostname.toLowerCase().replace(/^www\./, '')
    if (host === 'github.com' || host.endsWith('.github.com')) return { key: 'github', label: 'GitHub' }
    if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) return { key: 'linkedin', label: 'LinkedIn' }
    if (host === 'naukri.com' || host.endsWith('.naukri.com')) return { key: 'naukri', label: 'Naukri' }
    if (host === 'instagram.com' || host.endsWith('.instagram.com')) return { key: 'instagram', label: 'Instagram' }
    if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.com') {
      return { key: 'facebook', label: 'Facebook' }
    }
    if (host === 'x.com' || host === 'twitter.com' || host.endsWith('.twitter.com')) {
      return { key: 'x', label: 'X' }
    }
    return { key: 'website', label: 'Website' }
  } catch {
    return null
  }
}
