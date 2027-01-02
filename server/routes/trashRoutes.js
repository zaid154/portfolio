// Express routes for trash
import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validateMiddleware.js'
import { permanentDeleteSchema } from '../validators/schemas.js'
import {
  listTrash,
  restoreTrashItem,
  permanentlyDeleteTrashItem,
  emptyTrash,
} from '../controllers/trashController.js'

const router = express.Router()

router.use(protect)

router.get('/', listTrash)
router.post('/:id/restore', restoreTrashItem)
router.delete('/:id', validate(permanentDeleteSchema), permanentlyDeleteTrashItem)
router.delete('/', validate(permanentDeleteSchema), emptyTrash)

export default router
