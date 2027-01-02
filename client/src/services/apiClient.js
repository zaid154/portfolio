import axios from 'axios'

let onUnauthorized = null
export function registerUnauthorizedHandler(fn) {
  onUnauthorized = typeof fn === 'function' ? fn : null
}

// In dev, VITE_API_URL is unset → the relative '/api' hits the Vite proxy (same origin,
// no CORS). In production it's set at build time to the deployed backend, e.g.
// https://<your-render-service>.onrender.com/api (Vercel), or '/api' for a same-origin deploy.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  // The API sleeps on Render's free plan; a cold start legitimately takes 30-60s,
  // so this is a "something is actually broken" ceiling, not a latency budget.
  // Nothing waits on it visually — useSite() paints cached/snapshot content first.
  timeout: 45000,
})

// Record the API origin so index.html can preconnect to it on the NEXT visit,
// before the bundle loads. The origin can't be known from static HTML, and this
// is the cheapest way to hand it over. Purely an optimisation — wrapped because
// localStorage throws in Safari private mode.
try {
  const base = import.meta.env.VITE_API_URL
  if (base && /^https?:\/\//i.test(base)) {
    localStorage.setItem('portfolio_api_origin', new URL(base).origin)
  }
} catch {
  // Storage blocked or an unparseable base URL — skip the hint.
}

// Clear expired/revoked admin session cleanly when an authenticated call returns 401.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const reqUrl = String(error?.config?.url || '')
    const isAuthProbe = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/me')
    if (error?.response?.status === 401 && !isAuthProbe) {
      onUnauthorized?.()
    }
    return Promise.reject(error)
  }
)

export function getErrorMessage(error) {
  if (error?.response?.data?.message) return error.response.data.message
  // No response = the API server is unreachable (usually still starting up or offline).
  if (error?.code === 'ERR_NETWORK' || (error?.request && !error?.response)) {
    return import.meta.env.DEV
      ? 'Cannot reach the server. Start the backend with "npm run dev".'
      : 'Unable to reach the server right now. Please try again in a moment.'
  }
  return error?.message || 'Something went wrong'
}
