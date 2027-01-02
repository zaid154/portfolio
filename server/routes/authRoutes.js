// Express routes for auth
import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validateMiddleware.js'
import { loginSchema, profileSchema, passwordSchema } from '../validators/schemas.js'
import { login, logout, me, updateProfile, changePassword } from '../controllers/authController.js'

const router = express.Router()

router.post('/login', validate(loginSchema), login)
router.post('/logout', protect, logout)
router.get('/me', protect, me)
router.put('/profile', protect, validate(profileSchema), updateProfile)
router.put('/password', protect, validate(passwordSchema), changePassword)

export default router
