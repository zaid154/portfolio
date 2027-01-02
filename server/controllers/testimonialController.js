// Request handlers for testimonial
import { asyncHandler } from '../utils/asyncHandler.js'
import { extractProfileAvatar } from '../utils/avatarExtractor.js'

export const fetchAvatar = asyncHandler(async (req, res) => {
  const result = await extractProfileAvatar(req.body.profileUrl)
  res.json(result)
})
