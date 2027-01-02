import dns from 'node:dns/promises'
import net from 'node:net'
import { ApiError } from './apiError.js'

const FETCH_TIMEOUT_MS = 5000
const MAX_REDIRECTS = 3
const MAX_HTML_BYTES = 512 * 1024

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
}

const GITHUB_RESERVED = new Set([
  'orgs',
  'topics',
  'features',
  'settings',
  'marketplace',
  'explore',
  'apps',
  'collections',
  'sponsors',
  'about',
  'pricing',
])

const INSTAGRAM_RESERVED = new Set(['p', 'reel', 'reels', 'stories', 'explore', 'accounts', 'direct', 'about'])
const FACEBOOK_RESERVED = new Set(['profile.php', 'watch', 'groups', 'events', 'login', 'share', 'pages', 'marketplace', 'help'])
const X_RESERVED = new Set(['i', 'explore', 'home', 'search', 'intent', 'compose', 'messages', 'settings'])

const BLOCKED_HOSTS = new Set(['localhost', 'metadata.google.internal', '169.254.169.254'])

function ipv4ToInt(ip) {
  return ip.split('.').reduce((acc, octet) => ((acc << 8) | Number(octet)) >>> 0, 0)
}

function isPrivateIpv4(ip) {
  const n = ipv4ToInt(ip)
  const inRange = (start, end) => n >= ipv4ToInt(start) && n <= ipv4ToInt(end)
  return (
    inRange('0.0.0.0', '0.255.255.255') ||
    inRange('10.0.0.0', '10.255.255.255') ||
    inRange('100.64.0.0', '100.127.255.255') ||
    inRange('127.0.0.0', '127.255.255.255') ||
    inRange('169.254.0.0', '169.254.255.255') ||
    inRange('172.16.0.0', '172.31.255.255') ||
    inRange('192.0.0.0', '192.0.0.255') ||
    inRange('192.0.2.0', '192.0.2.255') ||
    inRange('192.168.0.0', '192.168.255.255') ||
    inRange('198.18.0.0', '198.19.255.255') ||
    inRange('198.51.100.0', '198.51.100.255') ||
    inRange('203.0.113.0', '203.0.113.255') ||
    n >= ipv4ToInt('224.0.0.0')
  )
}

function isPrivateIp(address) {
  const ip = String(address || '').trim().toLowerCase()
  const ver = net.isIP(ip)
  if (ver === 4) return isPrivateIpv4(ip)
  if (ver !== 6) return true
  if (ip === '::' || ip === '::1') return true
  if (ip.startsWith('fc') || ip.startsWith('fd')) return true
  if (/^fe[89ab]/.test(ip) || ip.startsWith('ff')) return true
  if (ip.startsWith('::ffff:')) {
    const mapped = ip.slice(7)
    if (net.isIP(mapped) === 4) return isPrivateIpv4(mapped)
    const hexMatch = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(mapped)
    if (hexMatch) {
      const hi = parseInt(hexMatch[1], 16)
      const lo = parseInt(hexMatch[2], 16)
      const v4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`
      return isPrivateIpv4(v4)
    }
    return true
  }
  return false
}

export function normalizePublicHttpUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim()
  if (!trimmed) throw new ApiError(400, 'Profile URL is required')

  const withScheme =
    /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed.replace(/^\/+/, '')}`

  let parsed
  try {
    parsed = new URL(withScheme)
  } catch {
    throw new ApiError(422, 'Invalid profile URL')
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ApiError(422, 'Only HTTP and HTTPS profile URLs are allowed')
  }
  if (parsed.username || parsed.password) {
    throw new ApiError(422, 'URLs with embedded credentials are not allowed')
  }
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new ApiError(422, 'Custom ports are not allowed')
  }

  const host = parsed.hostname.toLowerCase()
  if (
    !host ||
    !host.includes('.') ||
    BLOCKED_HOSTS.has(host) ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new ApiError(422, 'Private or local network hostnames are not allowed')
  }
  if (net.isIP(host) && isPrivateIp(host)) {
    throw new ApiError(422, 'Private IP addresses are not allowed')
  }
  return parsed
}

async function assertPublicDns(parsedUrl) {
  const host = parsedUrl.hostname.toLowerCase()
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new ApiError(422, 'Private IP addresses are not allowed')
    return
  }
  let records
  try {
    records = await dns.lookup(host, { all: true })
  } catch {
    throw new ApiError(422, 'Could not resolve profile hostname')
  }
  if (!records?.length || records.some((r) => isPrivateIp(r.address))) {
    throw new ApiError(422, 'Resolved host points to a non-public address')
  }
}

async function safeFetch(rawUrl, { method = 'GET', headers = {} } = {}) {
  let current = normalizePublicHttpUrl(rawUrl)
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicDns(current)
    const res = await fetch(current.href, {
      method,
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location')
      if (!location) return { res, finalUrl: current.href }
      current = normalizePublicHttpUrl(new URL(location, current.href).href)
      continue
    }
    return { res, finalUrl: current.href }
  }
  throw new Error('Too many redirects')
}

export function detectProfilePlatform(parsedUrl) {
  const host = parsedUrl.hostname.toLowerCase().replace(/^www\./, '')
  const segs = parsedUrl.pathname.split('/').filter(Boolean)

  if (host === 'github.com' || host.endsWith('.github.com')) {
    const candidate = segs[0] || ''
    const username =
      /^[a-zA-Z0-9-]+$/.test(candidate) && !GITHUB_RESERVED.has(candidate.toLowerCase()) ? candidate : ''
    return { platform: 'GitHub', key: 'github', username, domain: host }
  }
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) {
    const username = segs[0]?.toLowerCase() === 'in' && segs[1] ? segs[1] : ''
    return { platform: 'LinkedIn', key: 'linkedin', username, domain: host }
  }
  if (host === 'naukri.com' || host.endsWith('.naukri.com')) {
    const username = segs[segs.length - 1] || ''
    return { platform: 'Naukri', key: 'naukri', username, domain: host }
  }
  if (host === 'instagram.com' || host.endsWith('.instagram.com')) {
    const candidate = segs[0] || ''
    const username =
      candidate && !INSTAGRAM_RESERVED.has(candidate.toLowerCase()) ? candidate.replace(/^@/, '') : ''
    return { platform: 'Instagram', key: 'instagram', username, domain: host }
  }
  if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.com') {
    const candidate = segs[0] || ''
    const username = candidate && !FACEBOOK_RESERVED.has(candidate.toLowerCase()) ? candidate : ''
    return { platform: 'Facebook', key: 'facebook', username, domain: host }
  }
  if (host === 'x.com' || host === 'twitter.com' || host.endsWith('.twitter.com')) {
    const candidate = segs[0] || ''
    const username = candidate && !X_RESERVED.has(candidate.toLowerCase()) ? candidate.replace(/^@/, '') : ''
    return { platform: 'X', key: 'x', username, domain: host }
  }
  return { platform: 'Website', key: 'website', username: '', domain: host }
}

function decodeHtmlEntities(str = '') {
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&#38;/gi, '&')
    .replace(/&#x2f;/gi, '/')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

function readAttrs(tag = '') {
  const attrs = {}
  const re = /([a-zA-Z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g
  let m
  while ((m = re.exec(tag))) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? ''
  }
  return attrs
}

function extractMetaCandidates(html = '', baseUrl) {
  const found = {
    'og:image:secure_url': [],
    'og:image': [],
    'twitter:image': [],
    'twitter:image:src': [],
    image_src: [],
  }

  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = readAttrs(m[0])
    const key = String(attrs.property || attrs.name || attrs.itemprop || '').trim().toLowerCase()
    const content = decodeHtmlEntities(String(attrs.content || '').trim())
    if (content && found[key]) found[key].push(content)
  }

  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = readAttrs(m[0])
    const rel = String(attrs.rel || '').toLowerCase().split(/\s+/)
    const href = decodeHtmlEntities(String(attrs.href || '').trim())
    if (href && rel.includes('image_src')) found.image_src.push(href)
  }

  const ordered = [
    ...found['og:image:secure_url'],
    ...found['og:image'],
    ...found['twitter:image'],
    ...found['twitter:image:src'],
    ...found.image_src,
  ]

  const resolved = []
  for (const raw of ordered) {
    try {
      const abs = new URL(raw, baseUrl)
      if (abs.protocol === 'http:' || abs.protocol === 'https:') {
        resolved.push(abs.href)
      }
    } catch {
      // Ignore malformed candidate URLs
    }
  }
  return [...new Set(resolved)]
}

function isPlaceholderImage(url, platformKey) {
  const lower = String(url || '').toLowerCase()
  if (!lower || !/^https?:\/\//.test(lower)) return true

  if (
    /(?:default[-_]?avatar|no[-_]?avatar|placeholder|silhouette|blank[-_]?profile|ghost[-_]?person|anon(?:ymous)?[-_]?avatar|og[-_]?default|share[-_]?default)/i.test(
      lower
    )
  ) {
    return true
  }

  if (platformKey === 'linkedin') {
    if (
      /static\.licdn\.com|licdn\.com\/aero|ghost|li-bug|linkedin-logo|company-logo|default-shrink/i.test(lower)
    ) {
      return true
    }
  }
  if (platformKey === 'instagram') {
    if (/static\.cdninstagram\.com|rsrc\.php|instagram.*(?:logo|icon|glyph)/i.test(lower)) return true
  }
  if (platformKey === 'facebook') {
    if (/fbcdn\.net\/rsrc\.php|facebook\.com\/images\/fb_icon|fb_icon/i.test(lower)) return true
  }
  if (platformKey === 'x') {
    if (/abs\.twimg\.com\/(?:sticky|responsive-web)|default_profile/i.test(lower)) return true
  }
  if (platformKey === 'naukri') {
    if (/static\.naukimg\.com\/.*(?:logo|favicon|og[-_]?image|naukri)/i.test(lower)) return true
  }

  return false
}

async function verifyImageResponse(url) {
  try {
    let { res, finalUrl } = await safeFetch(url, {
      method: 'HEAD',
      headers: {
        'User-Agent': BROWSER_HEADERS['User-Agent'],
        Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5',
      },
    })

    if (res.status === 405 || res.status === 403 || res.status === 501) {
      ({ res, finalUrl } = await safeFetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': BROWSER_HEADERS['User-Agent'],
          Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5',
          Range: 'bytes=0-2048',
        },
      }))
    }

    if (!res.ok) return null
    const ctype = String(res.headers.get('content-type') || '').toLowerCase()
    if (!ctype.startsWith('image/') || ctype.includes('svg')) return null
    const clen = Number(res.headers.get('content-length') || 0)
    if (clen > 0 && clen < 400) return null
    return finalUrl || url
  } catch {
    return null
  }
}

async function readHeadHtml(res) {
  if (!res.body) return ''
  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: false })
  let html = ''
  let bytes = 0
  try {
    while (bytes < MAX_HTML_BYTES) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      html += decoder.decode(value, { stream: true })
      if (/<\/head>/i.test(html)) break
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
  return html
}

async function tryGitHubApi(username) {
  if (!username) return null
  try {
    const { res } = await safeFetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Portfolio-CMS-Avatar-Extractor/1.0',
      },
    })
    if (res.ok) {
      const data = await res.json().catch(() => null)
      if (data?.avatar_url && !isPlaceholderImage(data.avatar_url, 'github')) {
        return { avatarUrl: data.avatar_url, name: data.name || '' }
      }
    }
  } catch {
    // Fall through to redirect / unavatar checks
  }

  try {
    const verified = await verifyImageResponse(`https://github.com/${encodeURIComponent(username)}.png`)
    if (verified) return { avatarUrl: verified, name: '' }
  } catch {
    // Fall through
  }
  return null
}

async function tryHtmlScrape(profileUrl, meta) {
  try {
    const { res, finalUrl } = await safeFetch(profileUrl, { headers: BROWSER_HEADERS })
    const lowerFinal = finalUrl.toLowerCase()
    if (lowerFinal.includes('linkedin.com/authwall') || lowerFinal.includes('linkedin.com/uas/login')) {
      return null
    }
    const ctype = String(res.headers.get('content-type') || '').toLowerCase()
    if (!res.ok || (!ctype.includes('text/html') && !ctype.includes('application/xhtml'))) {
      return null
    }

    const html = await readHeadHtml(res)
    if (!html) return null

    const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)
    const title = (titleMatch?.[1] || '').trim()
    if (/^(?:sign in|log in|login|join linkedin)\b/i.test(title) && meta.key !== 'website') {
      return null
    }

    const candidates = extractMetaCandidates(html, finalUrl)
    for (const candidate of candidates) {
      if (isPlaceholderImage(candidate, meta.key)) continue
      const verified = await verifyImageResponse(candidate)
      if (verified && !isPlaceholderImage(verified, meta.key)) return verified
    }
  } catch {
    // Blocked, timed out, or unparseable -> continue to fallback
  }
  return null
}

async function tryUnavatarFallback(meta) {
  let target = ''
  if (meta.key === 'github' && meta.username) {
    target = `https://unavatar.io/github/${encodeURIComponent(meta.username)}?fallback=false`
  } else if (meta.key === 'x' && meta.username) {
    target = `https://unavatar.io/x/${encodeURIComponent(meta.username)}?fallback=false`
  } else if (meta.key === 'instagram' && meta.username) {
    target = `https://unavatar.io/instagram/${encodeURIComponent(meta.username)}?fallback=false`
  } else if (meta.key === 'facebook' && meta.username) {
    target = `https://unavatar.io/facebook/${encodeURIComponent(meta.username)}?fallback=false`
  } else if (meta.key === 'website' && meta.domain) {
    target = `https://unavatar.io/${encodeURIComponent(meta.domain)}?fallback=false`
  }
  if (!target) return null

  const verified = await verifyImageResponse(target)
  if (!verified || isPlaceholderImage(verified, meta.key)) return null
  return verified
}

export async function extractProfileAvatar(rawProfileUrl) {
  const parsed = normalizePublicHttpUrl(rawProfileUrl)
  await assertPublicDns(parsed)
  const meta = detectProfilePlatform(parsed)

  // Step 1: GitHub API
  if (meta.key === 'github' && meta.username) {
    const gh = await tryGitHubApi(meta.username)
    if (gh?.avatarUrl) {
      return {
        success: true,
        avatarUrl: gh.avatarUrl,
        platform: meta.platform,
        name: gh.name || undefined,
      }
    }
  }

  // Step 2: Public profile HTML meta scraping
  const scraped = await tryHtmlScrape(parsed.href, meta)
  if (scraped) {
    return { success: true, avatarUrl: scraped, platform: meta.platform }
  }

  // Step 3: unavatar.io public fallback
  const fallback = await tryUnavatarFallback(meta)
  if (fallback) {
    return { success: true, avatarUrl: fallback, platform: meta.platform }
  }

  // Step 4: Safe blocked / login-walled response
  return {
    success: false,
    platform: meta.platform,
    message: 'Could not auto-fetch from this private/protected profile. Please upload or paste image URL.',
  }
}
