import { useEffect, useSyncExternalStore } from 'react'
import { api, registerUnauthorizedHandler } from './apiClient'

// Clean up any legacy localStorage token left from pre-HttpOnly sessions.
try {
  window.localStorage.removeItem('portfolio_admin_token')
} catch {
  /* ignore */
}

let state = { checked: false, authenticated: false, user: null }
let inflight = null
const listeners = new Set()

const emit = () => listeners.forEach((fn) => fn())
const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const getSnapshot = () => state

export function setAuthUser(user) {
  state = { checked: true, authenticated: Boolean(user), user: user || null }
  emit()
}

export function clearAuthSession() {
  state = { checked: true, authenticated: false, user: null }
  emit()
}

registerUnauthorizedHandler(clearAuthSession)

export function checkAuthSession({ force = false } = {}) {
  if (state.checked && !force) return Promise.resolve(state)
  if (inflight) return inflight

  inflight = api
    .get('/auth/me')
    .then(({ data }) => {
      setAuthUser(data?.user || null)
      return state
    })
    .catch(() => {
      clearAuthSession()
      return state
    })
    .finally(() => {
      inflight = null
    })

  return inflight
}

export function useAuthSession() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  useEffect(() => {
    if (!snapshot.checked) checkAuthSession()
  }, [snapshot.checked])
  return snapshot
}
