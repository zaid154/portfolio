// Mongoose schema for deleted item
import mongoose from 'mongoose'

const deletedItemSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ['content', 'message', 'media-field'],
      required: true,
      index: true,
    },
    originalId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    contentType: {
      type: String,
      trim: true,
      default: '',
    },
    field: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      trim: true,
      default: '',
    },
    snapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    deletedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true, minimize: false }
)

export default mongoose.model('DeletedItem', deletedItemSchema, 'trash')
