import { useEffect, useState } from 'react'
import { api } from './api'

// ─── Instant paint, then revalidate ──────────────────────────────────────────
// The API runs on a free Render instance that sleeps after ~15 minutes idle, so
// the first request after a quiet period can take 30-60s. Blocking the whole page
// on that is what caused the "blank screen after deploy" problem. Content is now
// read from three sources, fastest first — each one only fills in for the ones
// that haven't answered yet:
//
//   1. localStorage — a returning visitor's last successful payload, read
//      SYNCHRONOUSLY during the first render, so the full site paints on the
//      first commit with zero network wait.
//   2. /site-snapshot.json — a build-time dump of /public/site (see
//      scripts/snapshot.mjs) served straight off the Vercel CDN. index.html
//      starts fetching it in <head>, before the JS bundle is even parsed, and
//      parks the promise on window.__SITE_SNAPSHOT__ for us to consume.
//   3. The live API — always authoritative. It overwrites whatever is on screen
//      when it lands and re-seeds the localStorage cache.
//
// The database is still the SINGLE source of truth: 1 and 2 are just older copies
// of it, and there is no hardcoded fallback content — an empty DB shows empty
// sections exactly as before.
const SITE_CACHE_KEY = 'portfolio_site_cache'
// Bump this whenever the shape or caching semantics of `site` change — old
// envelopes are ignored so visitors don't stay pinned to stale local copies.
const SITE_CACHE_VERSION = 4
// localStorage quotas sit around 5MB and throw when exceeded. Anything this big
// isn't worth caching, so skip the write instead of risking a QuotaExceededError.
const SITE_CACHE_MAX_CHARS = 1500000
const SNAPSHOT_URL = '/site-snapshot.json'

function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function latestItemTimestamp(site) {
  if (!isPlainObject(site)) return 0
  let latest = 0
  for (const list of Object.values(site)) {
    if (!Array.isArray(list)) continue
    for (const item of list) {
      const ts = Date.parse(item?.updatedAt || item?.createdAt || '')
      if (Number.isFinite(ts) && ts > latest) latest = ts
    }
  }
  return latest
}

function isSnapshotNewer(snap, current) {
  const snapItemTs = snap.itemTimestamp || 0
  const curItemTs = current.itemTimestamp || 0
  if (snapItemTs !== curItemTs) return snapItemTs > curItemTs
  return (snap.generatedAt || 0) > (current.serverTime || 0)
}

// Every localStorage touch is wrapped: Safari private mode throws on read AND
// write, and a half-written or stale-schema envelope must never break the render.
function readSiteCache() {
  try {
    const raw = window.localStorage.getItem(SITE_CACHE_KEY)
    if (!raw) return null
    const envelope = JSON.parse(raw)
    if (!isPlainObject(envelope) || envelope.v !== SITE_CACHE_VERSION) return null
    if (!isPlainObject(envelope.site)) return null
    return {
      site: envelope.site,
      serverTime: Number(envelope.serverTime) || 0,
      itemTimestamp: Number(envelope.itemTimestamp) || latestItemTimestamp(envelope.site),
    }
  } catch {
    // Unavailable, unparseable, or written by an older schema — ignore it.
    return null
  }
}

export function clearSiteCache() {
  try {
    window.localStorage.removeItem(SITE_CACHE_KEY)
  } catch {
    /* ignore */
  }
}

function writeSiteCache(site, serverTime = 0) {
  try {
    const itemTimestamp = latestItemTimestamp(site)
    const json = JSON.stringify({
      v: SITE_CACHE_VERSION,
      savedAt: Date.now(),
      serverTime: Number(serverTime) || 0,
      itemTimestamp,
      site,
    })
    if (json.length > SITE_CACHE_MAX_CHARS) {
      // Too big to store — drop any previous copy so we don't serve a stale one forever.
      window.localStorage.removeItem(SITE_CACHE_KEY)
      return
    }
    window.localStorage.setItem(SITE_CACHE_KEY, json)
  } catch {
    // Quota exceeded or storage blocked. The cache is an optimisation, never a requirement.
  }
}

// Reuse the request index.html already started; only fetch here if it's missing
// (dev without the inline script, or a browser that choked on it).
function readSnapshot() {
  try {
    const pending = window.__SITE_SNAPSHOT__
    const request =
      pending && typeof pending.then === 'function'
        ? pending
        : fetch(SNAPSHOT_URL).then((res) => (res.ok ? res.json() : null))
    return Promise.resolve(request)
      .then((body) => {
        if (!isPlainObject(body) || !isPlainObject(body.site)) return null
        return {
          site: body.site,
          generatedAt: Number(body.generatedAt) || 0,
          itemTimestamp: latestItemTimestamp(body.site),
        }
      })
      .catch(() => null)
  } catch {
    // No snapshot deployed (the SPA rewrite hands back index.html, which fails
    // to parse as JSON) — that's expected, not an error.
    return Promise.resolve(null)
  }
}

// Fire a lightweight unauthenticated ping in the background (with a 4-minute
// cooldown) so Render begins waking immediately on initial visits and after idle
// tab switches, while avoiding redundant calls right after bootstrap.js pinged.
const WAKE_SESSION_KEY = 'portfolio_api_woken_at'
const WAKE_COOLDOWN_MS = 4 * 60 * 1000
export function wakeBackendOnce(force = false) {
  const now = Date.now()
  if (!force) {
    const bootAt = Number(window.__API_WAKE_AT__) || 0
    if (bootAt && now - bootAt < WAKE_COOLDOWN_MS) return
    try {
      const last = Number(window.sessionStorage.getItem(WAKE_SESSION_KEY)) || 0
      if (last && now - last < WAKE_COOLDOWN_MS) return
    } catch {
      /* ignore sessionStorage failures */
    }
  }
  try {
    window.sessionStorage.setItem(WAKE_SESSION_KEY, String(now))
  } catch {
    /* ignore sessionStorage failures */
  }
  window.__API_WAKE_AT__ = now
  api.get('/ping', { timeout: 45000, withCredentials: false }).catch(() => {
    /* ping is strictly opportunistic */
  })
}

// Returns { site, loading, source, stale }. `site` and `loading` keep their exact
// old meaning for existing callers, except that `loading` is now true ONLY while
// there is genuinely nothing to show — cached or snapshot content renders immediately.
export function useSite() {
  const [state, setState] = useState(() => {
    const cached = readSiteCache()
    return cached
      ? {
          site: cached.site,
          loading: false,
          source: 'cache',
          pending: true,
          serverTime: cached.serverTime,
          itemTimestamp: cached.itemTimestamp,
        }
      : { site: {}, loading: true, source: null, pending: true, serverTime: 0, itemTimestamp: 0 }
  })

  useEffect(() => {
    let alive = true
    // Once the live payload lands it wins permanently — a snapshot that resolves
    // late must never clobber fresher content.
    let hasLive = false
    let lastFetchAt = 0
    const REVALIDATE_MIN_MS = 4000

    wakeBackendOnce()

    readSnapshot().then((snapshot) => {
      if (!alive || hasLive || !snapshot) return
      // Promote a fresher build snapshot over an older localStorage cache immediately
      // instead of staying stale while a cold backend wakes up.
      setState((prev) => {
        if (prev.source && !isSnapshotNewer(snapshot, prev)) return prev
        writeSiteCache(snapshot.site, snapshot.generatedAt)
        return {
          site: snapshot.site,
          loading: false,
          source: 'snapshot',
          pending: prev.pending,
          serverTime: snapshot.generatedAt,
          itemTimestamp: snapshot.itemTimestamp,
        }
      })
    })

    const fetchLiveSite = (force = false) => {
      const now = Date.now()
      if (!force && now - lastFetchAt < REVALIDATE_MIN_MS) return
      lastFetchAt = now
      api
        .get('/public/site', { withCredentials: false })
        .then(({ data }) => {
          if (!alive) return
          hasLive = true
          const site = isPlainObject(data?.site) ? data.site : {}
          const serverTime = Number(data?.generatedAt) || 0
          setState({
            site,
            loading: false,
            source: 'live',
            pending: false,
            serverTime,
            itemTimestamp: latestItemTimestamp(site),
          })
          writeSiteCache(site, serverTime)
        })
        .catch(() => {
          if (!alive) return
          // An unreachable API must not blank out a page that's already rendering
          // cached or snapshot content — only clear the spinner if we have nothing.
          // Either way the request has settled, so `pending` goes false: an API that
          // never answers must not leave the "syncing" hint on screen forever.
          setState((prev) =>
            prev.loading
              ? { site: {}, loading: false, source: null, pending: false }
              : { ...prev, pending: false }
          )
        })
    }

    fetchLiveSite(true)

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'hidden') return
      wakeBackendOnce()
      fetchLiveSite(false)
    }
    window.addEventListener('focus', onFocusOrVisible)
    document.addEventListener('visibilitychange', onFocusOrVisible)

    return () => {
      alive = false
      window.removeEventListener('focus', onFocusOrVisible)
      document.removeEventListener('visibilitychange', onFocusOrVisible)
    }
  }, [])

  return {
    site: state.site,
    loading: state.loading,
    source: state.source, // 'cache' | 'snapshot' | 'live' | null
    stale: state.source !== 'live', // true while showing anything the API hasn't confirmed
    // Drives the "syncing" hint. Unlike `stale` it clears when the request
    // SETTLES, success or failure — a dead API leaves no permanent banner.
    syncing: state.pending,
  }
}

// Persisted dark/light theme, defaults to dark.
export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('portfolio_theme') || 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.body.dataset.bsTheme = theme
    document.body.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('portfolio_theme', theme)
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return { theme, toggle }
}

// Track which section is in view for active nav highlighting.
export function useScrollSpy(ids, offset = 120) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    function onScroll() {
      const pos = window.scrollY + offset
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= pos) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids, offset])

  return active
}
