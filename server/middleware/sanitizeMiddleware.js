// Express 5 makes req.query a read-only getter, so express-mongo-sanitize
// (which reassigns req.query) throws on every request. This sanitizer strips
// MongoDB operator keys ($... and dotted keys) plus prototype-pollution keys
// (__proto__, constructor, prototype) in place without reassigning req.query/params.
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const MAX_DEPTH = 12

function scrub(value, depth = 0, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || depth > MAX_DEPTH) return
  if (seen.has(value)) return
  seen.add(value)

  if (Array.isArray(value)) {
    for (const item of value) scrub(item, depth + 1, seen)
    return
  }

  for (const key of Object.keys(value)) {
    if (BLOCKED_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
      delete value[key]
      continue
    }
    scrub(value[key], depth + 1, seen)
  }
}

export function sanitize(req, _res, next) {
  scrub(req.body)
  scrub(req.params)
  scrub(req.query)
  next()
}
