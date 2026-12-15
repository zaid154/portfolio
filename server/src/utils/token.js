import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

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
