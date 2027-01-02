// Express routes for testimonial
import { Router } from 'express'
import { fetchAvatar } from '../controllers/testimonialController.js'
import { protect } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validateMiddleware.js'
import { fetchAvatarSchema } from '../validators/schemas.js'

const router = Router()

router.use(protect)
router.post('/fetch-avatar', validate(fetchAvatarSchema), fetchAvatar)

export default router
