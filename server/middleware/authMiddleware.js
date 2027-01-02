// Express middleware for auth
import jwt from 'jsonwebtoken'
import User from '../models/userModel.js'
import { env } from '../config/env.js'
import { isAllowedOrigin } from '../config/cors.js'
import { ApiError } from '../utils/apiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { AUTH_COOKIE_NAME, parseCookieValue } from '../utils/token.js'

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

function requestOrigin(req) {
  if (req.headers.origin) return req.headers.origin
  if (req.headers.referer) {
    try {
      return new URL(req.headers.referer).origin
    } catch {
      return ''
    }
  }
  return ''
}

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || ''
  const bearerToken = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  const cookieToken = parseCookieValue(req.headers.cookie, AUTH_COOKIE_NAME)
  const token = cookieToken || bearerToken

  if (!token) throw new ApiError(401, 'Authentication required')

  // Defense-in-depth CSRF check when authenticating via browser cookie on mutations.
  if (cookieToken && !bearerToken && env.nodeEnv === 'production' && MUTATING.has(req.method)) {
    const origin = requestOrigin(req)
    if (!origin || !isAllowedOrigin(origin)) {
      throw new ApiError(403, 'Blocked cross-site state-changing request')
    }
  }

  let decoded
  try {
    decoded = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] })
  } catch {
    // Expired or tampered token -> 401 (not a 500)
    throw new ApiError(401, 'Session expired. Please sign in again.')
  }

  const user = await User.findById(decoded.id).select('_id name email role tokenVersion')
  if (!user || user.role !== 'admin') throw new ApiError(401, 'Invalid authentication token')
  if (Number(decoded.tv ?? -1) !== Number(user.tokenVersion || 0)) {
    throw new ApiError(401, 'Session revoked. Please sign in again.')
  }

  req.user = user
  next()
})
