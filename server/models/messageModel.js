// Mongoose schema for message
import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'read', 'archived'], default: 'new' },
    source: { type: String, default: 'website' },
  },
  { timestamps: true }
)

export default mongoose.model('Message', messageSchema)
