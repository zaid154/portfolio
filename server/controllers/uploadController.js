// Request handlers for upload
import { upload } from '../config/cloudinary.js'
import { env } from '../config/env.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/apiError.js'
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../utils/cloudinary.js'

// Fail early with a clear message if Cloudinary isn't configured.
export function ensureCloudinary(_req, _res, next) {
  const c = env.cloudinary
  if (!c.cloudName || !c.apiKey || !c.apiSecret) {
    return next(new ApiError(503, 'Uploads are not set up. Add CLOUDINARY_* keys to .env.'))
  }
  next()
}

// Turn multer errors into clean API errors instead of opaque 500s.
export function uploadSingle(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 10MB).' : err.message || 'Upload failed'
      return next(new ApiError(err.statusCode || 400, msg))
    }
    next()
  })
}

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded')

  const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
    category: req.body?.category,
    mimetype: req.file.mimetype,
    originalname: req.file.originalname,
  })

  res.status(201).json({
    success: true,
    file: uploaded,
  })
})

export const deleteUploadedFile = asyncHandler(async (req, res) => {
  const publicId = String(req.body?.publicId || '').trim()
  const resourceType = req.body?.resourceType || 'image'
  const baseFolder = String(env.cloudinary.folder || 'portfolio-cms').replace(/\/+$/g, '')

  if (!publicId || !publicId.startsWith(`${baseFolder}/`)) {
    throw new ApiError(400, 'Invalid Cloudinary publicId')
  }

  await deleteFromCloudinary(publicId, resourceType)
  res.json({ success: true })
})
