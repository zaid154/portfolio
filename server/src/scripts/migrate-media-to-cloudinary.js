/**
 * Upload every local media file referenced by content (e.g. "/images/x.png",
 * "/resume.pdf" living in client/public) to Cloudinary, and rewrite the stored
 * value to the returned Cloudinary URL + save `media` metadata for lifecycle cleanup.
 *
 * Run:  node src/scripts/migrate-media-to-cloudinary.js   (from the server folder)
 */
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import { assertEnv, env } from '../config/env.js'
import { connectDb } from '../config/db.js'
import { allModels } from '../models/contentModels.js'
import { uploadBufferToCloudinary } from '../utils/cloudinary.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CLIENT_PUBLIC = path.resolve(__dirname, '../../../client/public')

function localFileFor(value) {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//')) return null
  const abs = path.resolve(CLIENT_PUBLIC, value.replace(/^\/+/, ''))
  if (!abs.startsWith(CLIENT_PUBLIC)) return null
  return fs.existsSync(abs) ? abs : null
}

function guessMime(absPath) {
  const ext = path.extname(absPath).toLowerCase()
  if (ext === '.pdf') return 'application/pdf'
  if (ext === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  if (ext === '.doc') return 'application/msword'
  if (ext === '.png') return 'image/png'
  if (ext === '.webp') return 'image/webp'
  if (ext === '.gif') return 'image/gif'
  return 'image/jpeg'
}

const uploadCache = new Map()
let uploadedCount = 0

async function uploadOnce(absPath) {
  if (uploadCache.has(absPath)) return uploadCache.get(absPath)
  const buf = fs.readFileSync(absPath)
  const mimetype = guessMime(absPath)
  const uploaded = await uploadBufferToCloudinary(buf, {
    mimetype,
    originalname: path.basename(absPath),
    category: mimetype.startsWith('image/') ? 'image' : 'resume',
  })
  uploadCache.set(absPath, uploaded)
  uploadedCount += 1
  return uploaded
}

async function run() {
  assertEnv()
  const c = env.cloudinary
  if (!c.cloudName || !c.apiKey || !c.apiSecret) {
    console.error('Cloudinary keys missing in .env — aborting.')
    process.exit(1)
  }
  await connectDb()

  let updatedDocs = 0
  for (const model of allModels()) {
    const docs = await model.find()
    for (const doc of docs) {
      const data = doc.data || {}
      const media = doc.media instanceof Map ? Object.fromEntries(doc.media.entries()) : { ...(doc.media || {}) }
      let dirty = false
      for (const [key, value] of Object.entries(data)) {
        const abs = localFileFor(value)
        if (!abs) continue
        const uploaded = await uploadOnce(abs)
        data[key] = uploaded.url
        media[key] = {
          url: uploaded.url,
          publicId: uploaded.publicId,
          resourceType: uploaded.resourceType,
        }
        dirty = true
        console.log(`  ${doc.type}/${doc.title}  .${key}:  ${value}  ->  ${uploaded.url}`)
      }
      if (dirty) {
        doc.data = data
        doc.media = media
        doc.markModified('data')
        doc.markModified('media')
        await doc.save()
        updatedDocs += 1
      }
    }
  }

  console.log(`\nUploaded ${uploadedCount} file(s) to Cloudinary; updated ${updatedDocs} document(s).`)
}

run()
  .then(async () => {
    await mongoose.disconnect()
    process.exit(0)
  })
  .catch(async (err) => {
    console.error(err)
    await mongoose.disconnect().catch(() => {})
    process.exit(1)
  })
