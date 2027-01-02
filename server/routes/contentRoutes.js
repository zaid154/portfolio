// Express routes for content
import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validateMiddleware.js'
import {
  contentSchema,
  contentUpdateSchema,
  detachMediaSchema,
} from '../validators/schemas.js'
import {
  listContent,
  createContent,
  updateContent,
  deleteContent,
  detachContentMedia,
} from '../controllers/contentController.js'

const router = express.Router()

router.use(protect)

router.get('/', listContent)
router.post('/', validate(contentSchema), createContent)
router.put('/:id', validate(contentUpdateSchema), updateContent)
router.post('/:id/detach-media', validate(detachMediaSchema), detachContentMedia)
router.delete('/:id', deleteContent)

export default router
