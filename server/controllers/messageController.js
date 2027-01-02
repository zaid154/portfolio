// Request handlers for message
import DeletedItem from '../models/deletedItemModel.js'
import Message from '../models/messageModel.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/apiError.js'

export const listMessages = asyncHandler(async (_req, res) => {
  const items = await Message.find().sort({ createdAt: -1 }).limit(500).lean()
  res.json({ success: true, items })
})

export const updateMessage = asyncHandler(async (req, res) => {
  const item = await Message.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
  })
  if (!item) throw new ApiError(404, 'Message not found')
  res.json({ success: true, item })
})

export const deleteMessage = asyncHandler(async (req, res) => {
  const doc = await Message.findById(req.params.id)
  if (!doc) throw new ApiError(404, 'Message not found')

  if (req.query.permanent === 'true') {
    await Message.findByIdAndDelete(doc._id)
    return res.json({ success: true, permanent: true })
  }

  const trashItem = await DeletedItem.create({
    kind: 'message',
    originalId: doc._id,
    contentType: 'message',
    title: doc.subject || 'Untitled message',
    summary: `${doc.name || 'Anonymous'} (${doc.email || ''})`,
    snapshot: {
      name: doc.name,
      email: doc.email,
      subject: doc.subject,
      message: doc.message,
      status: doc.status,
      source: doc.source,
    },
  })

  await Message.findByIdAndDelete(doc._id)
  res.json({ success: true, trashItem })
})
