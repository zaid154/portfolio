import express from 'express'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { permanentDeleteSchema } from '../validators/schemas.js'
import {
  listTrash,
  restoreTrashItem,
  permanentlyDeleteTrashItem,
  emptyTrash,
} from '../controllers/trash.controller.js'

const router = express.Router()

router.use(protect)

router.get('/', listTrash)
router.post('/:id/restore', restoreTrashItem)
router.delete('/:id', validate(permanentDeleteSchema), permanentlyDeleteTrashItem)
router.delete('/', validate(permanentDeleteSchema), emptyTrash)

export default router
