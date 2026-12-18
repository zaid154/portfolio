import { z } from 'zod'

const URL_FIELDS = new Set([
  'liveUrl',
  'githubUrl',
  'credentialUrl',
  'profileUrl',
  'link',
  'url',
  'image',
  'coverImage',
  'avatar',
  'logoImage',
])

const isSafeUrl = (value, { allowMailto = false } = {}) => {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed || trimmed === '#') return true
  if (trimmed.length > 2048) return false
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true
  if (allowMailto && /^(mailto:)?[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(trimmed)) return true
  return /^https?:\/\/[^\s]+$/i.test(trimmed)
}

const dataValueSchema = z.union([
  z.string().max(12000),
  z.number().finite(),
  z.boolean(),
  z.null(),
  z.array(z.string().max(500)).max(100),
])

const contentDataBase = z
  .record(z.string().min(1).max(60), dataValueSchema)
  .superRefine((obj, ctx) => {
    const keys = Object.keys(obj)
    if (keys.length > 60) {
      ctx.addIssue({ code: 'custom', message: 'Too many data fields (max 60).' })
      return
    }
    for (const key of keys) {
      if (URL_FIELDS.has(key) && typeof obj[key] === 'string') {
        if (!isSafeUrl(obj[key], { allowMailto: key === 'url' })) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message: `Invalid or unsafe URL scheme in "${key}". Only http(s), relative "/", or mailto URLs are permitted.`,
          })
        }
      }
    }
  })

const mediaAssetSchema = z.object({
  url: z
    .string()
    .trim()
    .max(2048)
    .refine((u) => /^https:\/\/res\.cloudinary\.com\/[^\s]+$/i.test(u) || /^https?:\/\/[^\s]+$/i.test(u), {
      message: 'Media URL must use HTTP(S)',
    }),
  publicId: z.string().trim().min(1).max(260),
  resourceType: z.enum(['image', 'raw', 'video']).default('image'),
})

const contentMediaSchema = z
  .record(z.string().min(1).max(40), mediaAssetSchema)
  .refine((m) => Object.keys(m).length <= 10, 'Too many media entries')
  .optional()

// Keep creation defaults separate from partial update validation so omitted keys
// in PUT (such as quick status toggles or arrow reorders) never wipe existing
// `data`, `order`, `featured`, or `status` fields.
const contentBodyBase = z.object({
  type: z.string().trim().min(2).max(60),
  title: z.string().trim().min(1).max(180),
  slug: z.string().trim().max(220).optional().or(z.literal('')),
  status: z.enum(['draft', 'published']),
  order: z.coerce.number().min(0).max(10000),
  featured: z.coerce.boolean(),
  data: contentDataBase,
  media: contentMediaSchema,
})

const contentBodyCreate = contentBodyBase.extend({
  status: z.enum(['draft', 'published']).default('published'),
  order: z.coerce.number().min(0).max(10000).default(0),
  featured: z.coerce.boolean().default(false),
  data: contentDataBase.default({}),
})

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email().max(160),
    password: z.string().min(8).max(128),
  }),
})

export const profileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(160),
  }),
})

export const passwordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required').max(128),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
  }),
})

export const contentSchema = z.object({ body: contentBodyCreate })

export const contentUpdateSchema = z.object({
  body: contentBodyBase
    .partial()
    .refine((b) => Object.keys(b).length > 0, 'At least one field must be provided for update'),
})

export const messageSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(160),
    subject: z.string().trim().min(2).max(160),
    message: z.string().trim().min(10).max(4000),
    website: z.string().max(200).optional(), // honeypot — real users leave this empty
  }),
})

export const messageUpdateSchema = z.object({
  body: z.object({
    status: z.enum(['new', 'read', 'archived']),
  }),
})

export const fetchAvatarSchema = z.object({
  body: z.object({
    profileUrl: z.string().trim().min(3, 'Profile URL is required').max(2048),
  }),
})

export const deleteUploadSchema = z.object({
  body: z.object({
    publicId: z.string().trim().min(1, 'publicId is required').max(260),
    resourceType: z.enum(['image', 'raw', 'video']).optional(),
  }),
})

export const detachMediaSchema = z.object({
  body: z.object({
    field: z.enum(['url', 'image', 'coverImage', 'avatar', 'logoImage']),
  }),
})

export const permanentDeleteSchema = z.object({
  body: z.object({
    confirmed: z.literal(true, {
      errorMap: () => ({ message: 'Explicit confirmation is required for permanent deletion.' }),
    }),
  }),
})
