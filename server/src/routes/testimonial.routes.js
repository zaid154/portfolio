import { Router } from 'express'
import { fetchAvatar } from '../controllers/testimonial.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { fetchAvatarSchema } from '../validators/schemas.js'

const router = Router()

router.use(protect)
router.post('/fetch-avatar', validate(fetchAvatarSchema), fetchAvatar)

export default router
