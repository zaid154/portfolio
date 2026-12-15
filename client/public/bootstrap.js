(function () {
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
  try {
    var origin = window.localStorage.getItem('portfolio_api_origin')
    if (origin && /^https?:\/\/[^\s"'<>]+$/.test(origin)) {
      ;['preconnect', 'dns-prefetch'].forEach(function (rel) {
        var link = document.createElement('link')
        link.rel = rel
        link.href = origin
        if (rel === 'preconnect') link.crossOrigin = ''
        document.head.appendChild(link)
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
