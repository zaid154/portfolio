(function () {
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname || '')
  var now = Date.now()

  // Start fetching the CDN build snapshot in <head> on initial page loads.
  try {
    window.__SITE_SNAPSHOT__ = fetch('/site-snapshot.json')
      .then(function (res) {
        return res.ok ? res.json() : null
      })
      .catch(function () {
        return null
      })
  } catch (e) {
    window.__SITE_SNAPSHOT__ = null
  }

  // Wake the API immediately on initial document parse (before JS chunks download)
  // and preconnect its origin for faster requests on both public and /admin routes.
  try {
    var apiBase = ''
    if (!isLocal) {
      var meta = document.querySelector('meta[name="portfolio-api-base"]')
      var metaVal = meta ? String(meta.getAttribute('content') || '').trim() : ''
      if (metaVal && /^https?:\/\/[^\s"'<>]+$/i.test(metaVal)) {
        apiBase = metaVal.replace(/\/+$/, '')
      }
      if (!apiBase) {
        var storedOrigin = window.localStorage.getItem('portfolio_api_origin') || ''
        if (/^https?:\/\/[^\s"'<>]+$/i.test(storedOrigin)) {
          apiBase = storedOrigin.replace(/\/+$/, '') + '/api'
        }
      }
    } else {
      apiBase = '/api'
    }

    if (apiBase) {
      if (/^https?:\/\//i.test(apiBase)) {
        var origin = new URL(apiBase).origin
        ;['preconnect', 'dns-prefetch'].forEach(function (rel) {
          var link = document.createElement('link')
          link.rel = rel
          link.href = origin
          if (rel === 'preconnect') link.crossOrigin = ''
          document.head.appendChild(link)
        })
      }

      window.__API_WAKE_AT__ = now
      try {
        window.sessionStorage.setItem('portfolio_api_woken_at', String(now))
      } catch (e) {}

      window.__API_WAKE__ = fetch(apiBase + '/ping', {
        mode: 'cors',
        credentials: 'omit',
        cache: 'no-store',
        keepalive: true,
      }).catch(function () {
        return null
      })
    }
  } catch (e) {}

  try {
    var t = window.localStorage.getItem('portfolio_theme') || 'dark'
    document.documentElement.dataset.theme = t
    if (document.body) {
      document.body.dataset.bsTheme = t
      if (t === 'dark') document.body.classList.add('dark')
    }
  } catch (e) {}

  try {
    var fontsLink = document.getElementById('google-fonts-css')
    if (fontsLink) {
      if (fontsLink.sheet) {
        fontsLink.media = 'all'
      } else {
        fontsLink.addEventListener('load', function () {
          fontsLink.media = 'all'
        })
      }
    }
  } catch (e) {}
})()
