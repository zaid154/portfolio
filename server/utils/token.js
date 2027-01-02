import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export const AUTH_COOKIE_NAME = 'portfolio_admin_token'

function parseTtlMs(raw = '12h') {
  const m = String(raw || '').trim().match(/^(\d+)\s*([smhd])$/i)
  if (!m) return 12 * 60 * 60 * 1000
  const n = Number(m[1])
  const unit = m[2].toLowerCase()
  const mult = unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000
  return n * mult
}

export function parseCookieValue(cookieHeader = '', name = AUTH_COOKIE_NAME) {
  if (!cookieHeader || typeof cookieHeader !== 'string') return ''
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    if (part.slice(0, eq).trim() !== name) continue
    try {
      return decodeURIComponent(part.slice(eq + 1).trim())
    } catch {
      return part.slice(eq + 1).trim()
    }
  }
  return ''
}

function cookieOptions(req) {
  const isProd = env.nodeEnv === 'production'
  let originHost = ''
  try {
    originHost = req?.headers?.origin ? new URL(req.headers.origin).host : ''
  } catch {
    originHost = ''
  }
  const reqHost = req?.get?.('host') || ''
  const isCrossSite = isProd && (!originHost || !reqHost || originHost !== reqHost)
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isCrossSite ? 'none' : 'lax',
    path: '/api',
  }
}

export function signToken(user) {
  return jwt.sign(
    {
      id: String(user._id),
      role: user.role,
      tv: Number(user.tokenVersion || 0),
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
      algorithm: 'HS256',
    }
  )
}

export function setAuthCookie(res, req, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...cookieOptions(req),
    maxAge: parseTtlMs(env.jwtExpiresIn),
  })
}

export function clearAuthCookie(res, req) {
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions(req))
}
