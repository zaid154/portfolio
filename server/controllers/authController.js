// Request handlers for auth
import User from '../models/userModel.js'
import { ApiError } from '../utils/apiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/token.js'

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const { password } = req.body
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password')
  }

  setAuthCookie(res, req, signToken(user))
  res.json({
    success: true,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  })
})

export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } })
  clearAuthCookie(res, req)
  res.json({ success: true, message: 'Signed out' })
})

export const me = (req, res) => {
  res.json({
    success: true,
    user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
  })
}

// Update the signed-in admin's name / email. Uses findByIdAndUpdate (not save) so
// the select:false password field isn't required-validated on an unrelated edit.
export const updateProfile = asyncHandler(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''

  const taken = await User.findOne({ email, _id: { $ne: req.user._id } })
  if (taken) throw new ApiError(409, 'That email is already in use')

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, email },
    { returnDocument: 'after', runValidators: true }
  )
  res.json({
    success: true,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  })
})

// Change the signed-in admin's password. Requires the current password; the model's
// pre('save') hook re-hashes the new one.
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body

  const user = await User.findById(req.user._id).select('+password')
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect')
  }

  user.password = newPassword
  user.passwordChangedAt = new Date()
  user.tokenVersion = Number(user.tokenVersion || 0) + 1
  await user.save()
  setAuthCookie(res, req, signToken(user))
  res.json({ success: true, message: 'Password updated' })
})
