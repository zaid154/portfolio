// Express routes for message
import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validateMiddleware.js'
import { messageUpdateSchema } from '../validators/schemas.js'
import { listMessages, updateMessage, deleteMessage } from '../controllers/messageController.js'

const router = express.Router()

router.use(protect)

router.get('/', listMessages)
router.put('/:id', validate(messageUpdateSchema), updateMessage)
router.delete('/:id', deleteMessage)

export default router
