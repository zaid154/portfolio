import multer from 'multer'
import { ApiError } from '../utils/apiError.js'
import { isSupportedMimeOrExt, MAX_DOC_BYTES } from '../utils/cloudinary.js'

const storage = multer.memoryStorage()

export const upload = multer({
  storage,
  limits: {
    fileSize: MAX_DOC_BYTES,
    files: 1,
    fields: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (!isSupportedMimeOrExt(file.mimetype, file.originalname)) {
      return cb(new ApiError(400, 'Unsupported file type. Upload JPG, PNG, WEBP, GIF, PDF, DOC, or DOCX.'))
    }
    return cb(null, true)
  },
})
