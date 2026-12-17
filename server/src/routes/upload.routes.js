import express from 'express'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { deleteUploadSchema } from '../validators/schemas.js'
import { ensureCloudinary, uploadSingle, uploadFile, deleteUploadedFile } from '../controllers/upload.controller.js'

const router = express.Router()

router.post('/', protect, ensureCloudinary, uploadSingle, uploadFile)
router.delete('/', protect, validate(deleteUploadSchema), ensureCloudinary, deleteUploadedFile)

export default router
