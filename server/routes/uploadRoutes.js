// Express routes for upload
import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validateMiddleware.js'
import { deleteUploadSchema } from '../validators/schemas.js'
import { ensureCloudinary, uploadSingle, uploadFile, deleteUploadedFile } from '../controllers/uploadController.js'

const router = express.Router()

router.post('/', protect, ensureCloudinary, uploadSingle, uploadFile)
router.delete('/', protect, validate(deleteUploadSchema), ensureCloudinary, deleteUploadedFile)

export default router
