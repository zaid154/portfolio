// Mongoose schema for site meta
import mongoose from 'mongoose'

const siteMetaSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
)

export default mongoose.model('SiteMeta', siteMetaSchema, 'sitemeta')
