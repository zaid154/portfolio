import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'
import {
  FileStack,
  Plus,
  Info,
  ExternalLink,
  Copy,
  Trash2,
  Save,
  Upload,
  ImagePlus,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/apiClient'
import { contentTypes } from '../../utils/contentTypes'
import { initials } from '../../utils/site'
import { isEmailAddress, sanitizeHref, sanitizeImageSrc, stripMailto, detectProfilePlatform } from '../../utils/url'
import {
  SOCIAL_PLATFORMS,
  TYPE_ICONS,
  TYPE_TO_ANCHOR,
  FIELD_META,
  MULTILINE,
  IMAGE_FIELDS,
  STATUS_OPTIONS,
  VISIBILITY_OPTIONS,
  IMPORTANT_SINGLETON_TYPES,
  extractFileNameFromUrl,
} from './constants'
import { SocialIcon } from '../icons/SocialIcons'
import SelectDropdown from './SelectDropdown'
import ResumeSection from './ResumeSection'
import ResumePreviewModal from './ResumePreviewModal'
import { showUndoToast } from './adminToast'

const RASTER_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const RESUME_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])
const RESUME_EXT_RE = /\.(pdf|doc|docx)$/i
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const MAX_RESUME_BYTES = 10 * 1024 * 1024

function normalizeProfileInputUrl(raw = '') {
  const trimmed = String(raw || '').trim()
  if (!trimmed || trimmed.length < 4) return ''
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return /^https?:\/\/[^/\s]+\.[^/\s]+/i.test(trimmed) ? trimmed : ''
  }
  const candidate = `https://${trimmed.replace(/^\/+/, '')}`
  return /^https?:\/\/[^/\s]+\.[^/\s]+/i.test(candidate) ? candidate : ''
}

function findReplacedMediaFields(savedItem, nextDraft) {
  if (!savedItem?._id || !nextDraft) return []
  const fields = [...IMAGE_FIELDS, 'url']
  const replaced = []
  for (const f of fields) {
    const prevVal = String(savedItem.data?.[f] || '').trim()
    const nextVal = String(nextDraft.data?.[f] || '').trim()
    const hadCloudinary = Boolean(savedItem.media?.[f]?.publicId || /res\.cloudinary\.com/i.test(prevVal))
    if (prevVal && prevVal !== nextVal && hadCloudinary) {
      replaced.push({
        field: f,
        label: f === 'url' ? 'Resume file' : (FIELD_META[f]?.label || f),
        prevName: extractFileNameFromUrl(prevVal),
        nextName: nextVal ? extractFileNameFromUrl(nextVal) : '(removed)',
      })
    }
  }
  return replaced
}

function formatMediaSource(rawUrl = '') {
  const clean = String(rawUrl || '').trim()
  if (!clean) return ''
  try {
    const parsed = new URL(clean)
    const file = extractFileNameFromUrl(clean)
    return file && file !== parsed.hostname ? `${parsed.hostname} · ${file}` : parsed.hostname
  } catch {
    return clean
  }
}

function MediaPreviewThumb({ src, isAvatar, initialsFallback }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (failed || !src) {
    if (isAvatar && initialsFallback) {
      return <span className="upload-preview round initials">{initialsFallback}</span>
    }
    return (
      <span className="upload-placeholder-icon" aria-hidden="true">
        <ImagePlus size={18} />
      </span>
    )
  }

  return (
    <img
      className={`upload-preview${isAvatar ? ' round' : ''}`}
      src={src}
      alt="preview"
      onError={() => setFailed(true)}
    />
  )
}

export default function Editor({
  item,
  activeType,
  onSaved,
  onDeleted,
  onNew,
  onClose,
  onDirty,
  askConfirm,
  onRestoreTrash,
  onTrashChanged,
  onRegisterDiscard,
}) {
  const typeKey = item?.type || activeType
  const typeConfig = contentTypes.find((t) => t.key === typeKey)
  const [draft, setDraft] = useState(item)
  const [uploading, setUploading] = useState('')
  const [fetchingAvatar, setFetchingAvatar] = useState(false)
  const [avatarStatus, setAvatarStatus] = useState(null)
  const [resumePreviewUrl, setResumePreviewUrl] = useState('')
  const [busy, setBusy] = useState(false)

  const originalRef = useRef()
  const savedItemRef = useRef(item)
  const lastFetchedUrlRef = useRef('')
  const lastAutoAvatarRef = useRef('')
  const pendingUploadsRef = useRef(new Map())

  const cleanupAllPendingUploads = useCallback(async () => {
    const entries = Array.from(pendingUploadsRef.current.values())
    pendingUploadsRef.current.clear()
    if (!entries.length) return
    await Promise.allSettled(
      entries.map((pending) =>
        api.delete('/upload', {
          data: { publicId: pending.publicId, resourceType: pending.resourceType },
        })
      )
    )
  }, [])

  useEffect(() => {
    onRegisterDiscard?.(() => cleanupAllPendingUploads())
    return () => onRegisterDiscard?.(null)
  }, [cleanupAllPendingUploads, onRegisterDiscard])

  useEffect(() => {
    setDraft(item)
    savedItemRef.current = item
    originalRef.current = JSON.stringify(item)
    lastFetchedUrlRef.current = ''
    lastAutoAvatarRef.current = ''
    setAvatarStatus(null)
    setResumePreviewUrl('')
    pendingUploadsRef.current = new Map()
  }, [item])

  const isDirty = Boolean(
    draft && originalRef.current !== undefined && JSON.stringify(draft) !== originalRef.current
  )

  useEffect(() => {
    onDirty?.(isDirty)
  }, [isDirty, onDirty])

  const fetchProfileAvatar = useCallback(async (rawUrl, { silent = false, force = false, signal } = {}) => {
    const normalized = normalizeProfileInputUrl(rawUrl)
    if (!normalized) return

    setFetchingAvatar(true)
    setAvatarStatus({ tone: 'loading', text: 'Fetching profile photo...' })
    try {
      const { data } = await api.post('/testimonials/fetch-avatar', { profileUrl: normalized }, { signal })
      if (data?.success && data?.avatarUrl) {
        const prevAuto = lastAutoAvatarRef.current
        lastAutoAvatarRef.current = data.avatarUrl
        setDraft((prev) => {
          if (!prev) return prev
          const curAvatar = String(prev.data?.avatar || '').trim()
          const canApply =
            force || !curAvatar || (prevAuto && curAvatar === prevAuto) || curAvatar.includes('avatars.githubusercontent.com')
          const nextData = { ...(prev.data || {}) }
          if (canApply) nextData.avatar = data.avatarUrl
          const nextMedia = { ...(prev.media || {}) }
          if (canApply && nextMedia.avatar && nextMedia.avatar.url !== data.avatarUrl) {
            delete nextMedia.avatar
          }
          if (prev.type === 'testimonial' && !prev.data?.name && data.name) {
            nextData.name = data.name
          }
          const nextTitle = prev.type === 'testimonial' && !prev.title ? (nextData.name || prev.title) : prev.title
          return { ...prev, title: nextTitle, data: nextData, media: nextMedia }
        })
        setAvatarStatus({
          tone: 'ok',
          text: `Avatar synced from ${data.platform || 'profile'}`,
        })
        if (!silent) toast.success(`Fetched avatar from ${data.platform || 'profile'}`)
      } else {
        setAvatarStatus({
          tone: 'warn',
          text: 'Auto-fetch blocked by platform — please upload photo or paste image URL manually',
        })
      }
    } catch (err) {
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED' || err?.name === 'AbortError') return
      setAvatarStatus({
        tone: 'warn',
        text: 'Auto-fetch blocked by platform — please upload photo or paste image URL manually',
      })
      if (!silent) toast.error(getErrorMessage(err))
    } finally {
      setFetchingAvatar(false)
    }
  }, [])

  const profileUrl = draft?.data?.profileUrl || ''
  useEffect(() => {
    if (!draft || typeKey !== 'testimonial') return undefined
    const normalized = normalizeProfileInputUrl(profileUrl)
    if (!normalized) {
      setAvatarStatus(null)
      return undefined
    }

    const curAvatar = String(draft.data?.avatar || '').trim()
    const canAutoFill = !curAvatar || curAvatar === lastAutoAvatarRef.current
    if (!canAutoFill || lastFetchedUrlRef.current === normalized) return undefined

    const controller = new AbortController()
    const timer = setTimeout(() => {
      lastFetchedUrlRef.current = normalized
      fetchProfileAvatar(normalized, { silent: true, force: true, signal: controller.signal })
    }, 600)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [draft, typeKey, profileUrl, fetchProfileAvatar])

  const anchor = TYPE_TO_ANCHOR[activeType]
  const viewHref = anchor ? `/#${anchor}` : '/'

  if (!draft) {
    if (!typeConfig?.singleton) return null
    const Icon = TYPE_ICONS[activeType] || FileStack
    return (
      <section className="panel editor glass editor-empty">
        <div className="editor-empty-icon"><Icon size={30} /></div>
        <h3>{typeConfig?.label}</h3>
        <p>{typeConfig?.desc}</p>
        <p className="editor-empty-hint">No {typeConfig?.label} entry exists yet. Click below to create it.</p>
        <button className="btn primary compact" onClick={onNew}>
          <Plus size={15} /> Create {typeConfig?.label}
        </button>
      </section>
    )
  }

  const isTestimonial = typeKey === 'testimonial'
  const isSocialLink = typeKey === 'socialLink'
  const isResume = typeKey === 'resume'
  const isSingleton = Boolean(typeConfig?.singleton)
  const fields = typeConfig?.fields || []

  const setField = (k, v) => setDraft((prev) => (prev ? { ...prev, [k]: v } : prev))
  const setData = (k, v, mediaAsset) => {
    if (k === 'avatar') {
      if (sanitizeImageSrc(v)) {
        setAvatarStatus((cur) => (cur?.tone === 'warn' ? null : cur))
      } else if (!String(v || '').trim()) {
        lastFetchedUrlRef.current = ''
        lastAutoAvatarRef.current = ''
        setAvatarStatus(null)
      }
    }
    setDraft((prev) => {
      if (!prev) return prev
      const nextData = { ...(prev.data || {}), [k]: v }
      const nextMedia = { ...(prev.media || {}) }
      if (mediaAsset) {
        nextMedia[k] = mediaAsset
      } else if (nextMedia[k] && nextMedia[k].url !== v) {
        delete nextMedia[k]
      }
      const shouldSyncTitle = typeKey === 'testimonial' && k === 'name' && (!prev.title || prev.title === prev.data?.name)
      return { ...prev, title: shouldSyncTitle ? v : prev.title, data: nextData, media: nextMedia }
    })
  }

  async function cleanupPendingUpload(field) {
    const pending = pendingUploadsRef.current.get(field)
    if (!pending) return
    pendingUploadsRef.current.delete(field)
    try {
      await api.delete('/upload', {
        data: { publicId: pending.publicId, resourceType: pending.resourceType },
      })
    } catch {
      // Best-effort cleanup of uncommitted upload.
    }
  }

  async function executeSave(payload) {
    setBusy(true)
    try {
      const { data } = draft._id
        ? await api.put(`/admin/content/${draft._id}`, payload)
        : await api.post('/admin/content', payload)

      const savedDoc = data?.item || { ...draft, ...payload }
      pendingUploadsRef.current.clear()
      savedItemRef.current = savedDoc
      originalRef.current = JSON.stringify(savedDoc)
      if (isSingleton) {
        setDraft(savedDoc)
      }
      toast.success(`${typeConfig?.label || 'Entry'} saved successfully`)
      onSaved()
    } catch (err) {
      toast.error(getErrorMessage(err))
      throw err
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (busy || uploading) return
    const resolvedTitle = (
      draft.title ||
      (isTestimonial ? draft.data?.name : '') ||
      (isSingleton ? typeConfig?.label : '') ||
      ''
    ).trim()
    if (!resolvedTitle) {
      toast.error(isTestimonial ? 'Please add a Name or Title first' : 'Please add a title first')
      return
    }

    const nextData = { ...(draft.data || {}) }
    if (isSocialLink && typeof nextData.url === 'string') {
      const rawSocialUrl = nextData.url.trim()
      const isEmailLink =
        String(nextData.platform || '').toLowerCase().includes('email') ||
        /^mailto:/i.test(rawSocialUrl) ||
        isEmailAddress(rawSocialUrl)
      nextData.url = isEmailLink ? stripMailto(rawSocialUrl) : rawSocialUrl
    }

    if (typeKey === 'skill' && nextData.level !== undefined && String(nextData.level).trim() !== '') {
      const lvl = Number(nextData.level)
      if (Number.isNaN(lvl) || lvl < 0 || lvl > 100) {
        toast.error('Skill level % must be a number between 0 and 100')
        return
      }
      nextData.level = lvl
    }

    if (typeKey === 'siteSetting' && nextData.accentColor) {
      const color = String(nextData.accentColor).trim()
      if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) {
        toast.error('Accent color must be a valid hex code like #5A63E0')
        return
      }
    }

    const payload = {
      type: draft.type || activeType,
      title: resolvedTitle,
      status: draft.status || 'published',
      order: Number(draft.order || 0),
      featured: Boolean(draft.featured),
      data: nextData,
      media: draft.media || {},
    }

    // Check if this save performs an important change that merits confirmation.
    const saved = savedItemRef.current
    const replacedAssets = findReplacedMediaFields(saved, draft)
    const wasPublished = saved?._id && saved.status === 'published'
    const isNowHidden = payload.status !== 'published'
    const hidingPublished = wasPublished && isNowHidden
    const isImportantSection = IMPORTANT_SINGLETON_TYPES.has(typeKey) && Boolean(saved?._id)

    if (replacedAssets.length > 0 || hidingPublished || (isImportantSection && isDirty)) {
      const details = [{ label: 'Section', value: typeConfig?.label || typeKey }]
      if (!isSingleton) details.push({ label: 'Entry', value: resolvedTitle })
      if (isResume) {
        details.push({ label: 'Visibility', value: isNowHidden ? 'Hidden' : 'Visible on Hero' })
        details.push({ label: 'Button Label', value: nextData.label || 'Resume' })
        if (nextData.url) details.push({ label: 'Resume File', value: extractFileNameFromUrl(nextData.url) })
      } else {
        details.push({ label: 'Visibility', value: isNowHidden ? 'Hidden (Draft)' : 'Published (Visible)' })
      }
      if (replacedAssets.length > 0) {
        for (const r of replacedAssets) {
          details.push({ label: `${r.label} Change`, value: `${r.prevName} → ${r.nextName}` })
        }
      }

      const confirmTitle = replacedAssets.length
        ? (isResume ? 'Update & replace saved resume?' : 'Replace saved media asset?')
        : hidingPublished
          ? `Hide ${isSingleton ? typeConfig?.label : `“${resolvedTitle}”`}?`
          : `Save changes to ${typeConfig?.label}?`

      const confirmMsg = replacedAssets.length
        ? 'Once saved, the superseded file will be permanently removed from Cloudinary so orphaned files do not accumulate.'
        : hidingPublished
          ? 'This will hide it from visitors on your public portfolio until you publish it again.'
          : 'This updates live site configuration visible to visitors across your portfolio.'

      askConfirm({
        variant: 'primary',
        title: confirmTitle,
        message: confirmMsg,
        details,
        confirmLabel: 'Confirm & Save',
        busyLabel: 'Saving…',
        onConfirm: () => executeSave(payload),
      })
      return
    }

    await executeSave(payload)
  }

  function discardEdits() {
    if (!isDirty || busy || uploading) return
    askConfirm({
      variant: 'warning',
      title: 'Discard unsaved edits?',
      message: 'All uncommitted field changes and pending file uploads will be reverted to the last saved version.',
      confirmLabel: 'Discard Changes',
      onConfirm: async () => {
        await cleanupAllPendingUploads()
        setDraft(savedItemRef.current)
        setAvatarStatus(null)
        toast.success('Reverted to last saved state')
      },
    })
  }

  function remove() {
    if (busy || uploading) return
    if (!draft._id) {
      cleanupAllPendingUploads()
      onDeleted()
      return
    }
    const labelName = typeConfig?.label || typeKey
    const attached = IMAGE_FIELDS.concat('url')
      .map((f) => String(draft.data?.[f] || '').trim())
      .find(Boolean)

    askConfirm({
      variant: 'danger',
      title: `Delete ${isSingleton ? labelName : 'this entry'}?`,
      message: `This will remove it from your live portfolio and move a backup to Recovery Trash so you can restore it or permanently delete it later.`,
      details: [
        { label: 'Section', value: labelName },
        { label: 'Title', value: draft.title || draft.data?.name || 'Untitled' },
        { label: 'Status', value: draft.status === 'published' ? 'Published (Visible)' : 'Hidden (Draft)' },
        ...(attached ? [{ label: 'Attached Media', value: extractFileNameFromUrl(attached) }] : []),
      ],
      confirmLabel: 'Move to Trash',
      busyLabel: 'Removing…',
      onConfirm: async () => {
        setBusy(true)
        try {
          await cleanupAllPendingUploads()
          const { data } = await api.delete(`/admin/content/${draft._id}`)
          const trashId = data?.trashItem?._id
          onTrashChanged?.()
          onDeleted()
          if (trashId && onRestoreTrash) {
            showUndoToast({
              message: `Moved “${draft.title || labelName}” to Recovery`,
              onUndo: () => onRestoreTrash(trashId),
            })
          } else {
            toast.success('Moved to Recovery Trash')
          }
        } catch (err) {
          toast.error(getErrorMessage(err))
          throw err
        } finally {
          setBusy(false)
        }
      },
    })
  }

  async function detachSavedField(field, fieldLabel) {
    if (busy || uploading) return
    const currentUrl = String(draft.data?.[field] || '').trim()
    const savedUrl = String(savedItemRef.current?.data?.[field] || '').trim()
    const fileName = extractFileNameFromUrl(currentUrl || savedUrl)

    // Unsaved staged upload or unsaved URL edit
    if (!draft._id || !savedUrl || pendingUploadsRef.current.has(field)) {
      askConfirm({
        variant: 'warning',
        title: `Remove unsaved ${fieldLabel}?`,
        message: 'This clears the uncommitted file from the editor without altering the last saved entry.',
        details: fileName ? [{ label: 'File', value: fileName }] : [],
        confirmLabel: 'Remove',
        onConfirm: async () => {
          await cleanupPendingUpload(field)
          const savedVal = String(savedItemRef.current?.data?.[field] || '')
          const savedAsset = savedItemRef.current?.media?.[field]
          if (savedVal && field === 'url' && isResume && currentUrl !== savedVal) {
            // Revert staged replacement back to existing saved file cleanly
            setData(field, savedVal, savedAsset)
            toast.success('Restored previously saved resume')
          } else {
            setData(field, '')
          }
        },
      })
      return
    }

    askConfirm({
      variant: 'danger',
      title: field === 'url' && isResume ? 'Delete existing resume?' : `Remove saved ${fieldLabel}?`,
      message:
        field === 'url' && isResume
          ? 'This removes the resume download link from your live Hero section and moves the PDF reference to Recovery Trash (you can restore it or permanently delete it from Cloudinary anytime).'
          : 'This detaches the saved file from this entry and moves a backup to Recovery Trash.',
      details: [
        { label: 'Section', value: typeConfig?.label || typeKey },
        { label: 'File', value: fileName || currentUrl },
        ...(isResume ? [{ label: 'Button Label', value: draft.data?.label || 'Download Resume' }] : []),
      ],
      confirmLabel: isResume ? 'Delete Resume' : 'Remove File',
      busyLabel: 'Removing…',
      onConfirm: async () => {
        setBusy(true)
        try {
          const { data } = await api.post(`/admin/content/${draft._id}/detach-media`, { field })
          const updated = data?.item
          const trashId = data?.trashItem?._id
          if (updated) {
            savedItemRef.current = updated
            originalRef.current = JSON.stringify(updated)
            setDraft(updated)
          }
          onTrashChanged?.()
          onSaved()
          if (trashId && onRestoreTrash) {
            showUndoToast({
              message: isResume ? 'Resume deleted — saved in Recovery' : `${fieldLabel} removed — saved in Recovery`,
              onUndo: () => onRestoreTrash(trashId),
            })
          } else {
            toast.success('Removed and backed up to Recovery Trash')
          }
        } catch (err) {
          toast.error(getErrorMessage(err))
          throw err
        } finally {
          setBusy(false)
        }
      },
    })
  }

  async function duplicate() {
    if (busy || uploading) return
    setBusy(true)
    try {
      await api.post('/admin/content', {
        type: draft.type || activeType,
        title: `${draft.title || 'Untitled'} (copy)`,
        status: 'draft',
        order: Number(draft.order || 0) + 1,
        featured: false,
        data: draft.data || {},
        media: draft.media || {},
      })
      toast.success('Duplicated as Hidden (Draft)')
      onSaved()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function uploadFile(field, file) {
    if (!file || uploading) return
    const isResumeField = isResume && field === 'url'
    const maxBytes = isResumeField ? MAX_RESUME_BYTES : MAX_IMAGE_BYTES
    if (file.size > maxBytes) {
      toast.error(`File is too large (max ${isResumeField ? '10MB' : '8MB'}).`)
      return
    }
    if (isResumeField) {
      const validMime = file.type ? RESUME_MIME_TYPES.has(file.type) : true
      if (!validMime || !RESUME_EXT_RE.test(file.name)) {
        toast.error('Please choose a PDF, DOC, or DOCX file.')
        return
      }
    } else if (!RASTER_MIME_TYPES.has(file.type)) {
      toast.error('Please choose a JPG, PNG, WEBP, or GIF image (SVG is not allowed).')
      return
    }

    const body = new FormData()
    body.append('category', isResumeField ? 'resume' : 'image')
    body.append('file', file)
    setUploading(field)
    try {
      await cleanupPendingUpload(field)
      const { data } = await api.post('/upload', body)
      const asset = {
        url: data.file.url,
        publicId: data.file.publicId,
        resourceType: data.file.resourceType,
      }
      pendingUploadsRef.current.set(field, asset)
      setData(field, asset.url, asset)
      toast.success(
        isResumeField && savedItemRef.current?.data?.url
          ? 'New resume uploaded — click Save to apply replacement'
          : 'Uploaded to Cloudinary — click Save to apply'
      )
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUploading('')
    }
  }

  const selectSocialPlatform = (plat) => {
    setDraft((prev) => {
      if (!prev) return prev
      const prevPlat = String(prev.data?.platform || '').trim()
      const prevTitle = String(prev.title || '').trim()
      const shouldSyncTitle =
        !prevTitle ||
        SOCIAL_PLATFORMS.some((p) => p.toLowerCase() === prevTitle.toLowerCase()) ||
        (prevPlat && prevTitle.toLowerCase() === prevPlat.toLowerCase())
      const nextData = { ...(prev.data || {}), platform: plat }
      if (plat.toLowerCase() === 'email' && typeof nextData.url === 'string') {
        nextData.url = stripMailto(nextData.url)
      }
      return {
        ...prev,
        title: shouldSyncTitle ? plat : prev.title,
        data: nextData,
      }
    })
  }

  const renderField = (field) => {
    const meta = FIELD_META[field] || {}
    const value = draft.data?.[field] ?? ''
    const isImg = IMAGE_FIELDS.includes(field)
    const isPdf = isResume && field === 'url'
    const isSocialUrl = isSocialLink && field === 'url'
    const canUpload = isImg || isPdf
    const isFullWidth =
      MULTILINE.includes(field) ||
      isImg ||
      isPdf ||
      typeKey === 'seo' ||
      (typeKey === 'contactInfo' && field === 'location') ||
      (typeKey === 'siteText' && field.endsWith('Subtitle')) ||
      field === 'footerText' ||
      field === 'credentialUrl'
    const isColorField = field === 'accentColor'
    const isNumberField = field === 'level'
    const swatchColor = /^#[0-9a-f]{6}$/i.test(String(value).trim()) ? String(value).trim() : '#5A63E0'
    const isEmailSocial =
      isSocialUrl &&
      (String(draft.data?.platform || '').toLowerCase().includes('email') || isEmailAddress(value))
    const displayValue = isEmailSocial ? stripMailto(value) : value
    const resolvedLabel = isSocialUrl
      ? (isEmailSocial ? 'Email Address' : 'Profile URL')
      : isPdf
        ? 'Resume file / link'
        : (meta.label || field)
    const resolvedHint = isSocialUrl
      ? (isEmailSocial ? 'Enter email cleanly — mailto: is added automatically for visitors' : 'Full profile link (https://...)')
      : isPdf
        ? 'Upload a PDF or paste a link'
        : meta.hint
    const inputId = `field-${typeKey}-${field}`
    const uploadId = `upload-${typeKey}-${field}`
    const socialPlatKey = String(draft.data?.platform || '').toLowerCase()
    const placeholder = isSocialUrl
      ? (isEmailSocial
          ? 'e.g. zaidm1323@gmail.com'
          : socialPlatKey.includes('whatsapp')
            ? 'https://wa.me/919911946275'
            : socialPlatKey.includes('thread')
              ? 'https://www.threads.com/@username'
              : socialPlatKey.includes('instagram')
                ? 'https://www.instagram.com/username/'
                : socialPlatKey.includes('linkedin')
                  ? 'https://www.linkedin.com/in/username/'
                  : 'https://github.com/username')
      : isImg && field !== 'avatar'
        ? 'https://... (paste an image URL or upload below)'
        : (meta.placeholder || resolvedHint || '')
    const previewInitials = isTestimonial
      ? initials(draft.data?.name || draft.title || '?')
      : ''
    const hasValidAvatar = Boolean(sanitizeImageSrc(draft.data?.avatar))
    const safePreviewSrc = isImg ? sanitizeImageSrc(value) : ''
    const isCloudinaryAsset = /res\.cloudinary\.com/i.test(value)
    const normalizedProfile = field === 'profileUrl' ? normalizeProfileInputUrl(value) : ''
    const detectedPlatform = normalizedProfile ? detectProfilePlatform(normalizedProfile) : null
    const showFetchBtn = field === 'profileUrl' && Boolean(normalizedProfile) && (!hasValidAvatar || fetchingAvatar)
    const showStatus =
      field === 'profileUrl' &&
      Boolean(avatarStatus) &&
      (avatarStatus.tone === 'loading' ||
        avatarStatus.tone === 'ok' ||
        (avatarStatus.tone === 'warn' && !hasValidAvatar))

    const isSavedAsset =
      canUpload &&
      Boolean(savedItemRef.current?._id) &&
      Boolean(savedItemRef.current?.data?.[field]) &&
      savedItemRef.current.data[field] === value

    return (
      <div className={isFullWidth ? 'editor-field full' : 'editor-field'} key={field}>
        <label htmlFor={inputId} className="field-label">
          <span>{resolvedLabel}</span>
          {detectedPlatform && (
            <span className="fetch-platform-tag">{detectedPlatform.label}</span>
          )}
        </label>

        {MULTILINE.includes(field) ? (
          <textarea
            id={inputId}
            rows={isTestimonial ? 3 : 4}
            value={Array.isArray(value) ? value.join(', ') : value}
            onChange={(e) => setData(field, e.target.value)}
            placeholder={placeholder}
          />
        ) : showFetchBtn ? (
          <div className="input-with-btn">
            <input
              id={inputId}
              value={value}
              onChange={(e) => setData(field, e.target.value)}
              placeholder={placeholder}
            />
            <button
              type="button"
              className="avatar-fetch-btn"
              disabled={fetchingAvatar}
              onClick={() => {
                if (normalizedProfile) {
                  lastFetchedUrlRef.current = normalizedProfile
                  fetchProfileAvatar(normalizedProfile, { force: true })
                }
              }}
              title="Fetch profile picture from URL"
            >
              {fetchingAvatar ? <Loader2 size={13} className="spin" /> : <Sparkles size={13} />}
              <span>{fetchingAvatar ? 'Fetching…' : 'Fetch'}</span>
            </button>
          </div>
        ) : (canUpload || isSocialUrl) && displayValue ? (
          <div className="input-clear-wrap">
            <input
              id={inputId}
              type={isEmailSocial ? 'email' : 'text'}
              value={displayValue}
              onChange={(e) => setData(field, isEmailSocial ? stripMailto(e.target.value) : e.target.value)}
              placeholder={placeholder}
            />
            <button
              type="button"
              className="input-clear-btn"
              aria-label={`Clear ${resolvedLabel}`}
              title={isSavedAsset ? `Safely remove saved ${resolvedLabel}` : `Clear ${resolvedLabel}`}
              onClick={() => {
                if (isSavedAsset || pendingUploadsRef.current.has(field)) {
                  detachSavedField(field, resolvedLabel)
                } else {
                  setData(field, '')
                }
              }}
            >
              <X size={14} />
            </button>
          </div>
        ) : isColorField ? (
          <div className="color-input-wrap">
            <input
              type="color"
              className="color-swatch"
              value={swatchColor}
              onChange={(e) => setData(field, e.target.value)}
              aria-label="Pick accent color"
              title="Pick color"
            />
            <input
              id={inputId}
              value={displayValue}
              onChange={(e) => setData(field, e.target.value)}
              placeholder={placeholder}
            />
          </div>
        ) : (
          <input
            id={inputId}
            type={isEmailSocial ? 'email' : isNumberField ? 'number' : 'text'}
            min={isNumberField ? 0 : undefined}
            max={isNumberField ? 100 : undefined}
            value={displayValue}
            onChange={(e) => setData(field, isEmailSocial ? stripMailto(e.target.value) : e.target.value)}
            placeholder={placeholder}
          />
        )}

        {resolvedHint && !isImg && (
          <span className="field-helper">{resolvedHint}</span>
        )}

        {showStatus && (
          <div className="fetch-status-row">
            <span className={`fetch-status ${avatarStatus.tone}`}>
              {avatarStatus.tone === 'loading' && <Loader2 size={12} className="spin" />}
              {avatarStatus.tone === 'ok' && <CheckCircle2 size={12} />}
              {avatarStatus.tone === 'warn' && <AlertCircle size={12} />}
              <span>{avatarStatus.text}</span>
            </span>
          </div>
        )}

        {isSocialUrl && displayValue && (
          isEmailSocial ? (
            isEmailAddress(displayValue) && (
              <div className="social-url-meta">
                <SocialIcon platform="Email" size={13} />
                <span>Ready for hero mail button ({displayValue})</span>
              </div>
            )
          ) : sanitizeHref(value, { allowMailto: false }) ? (
            <div className="media-preview-actions">
              <a
                href={sanitizeHref(value, { allowMailto: false })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn ghost"
              >
                <ExternalLink size={13} /> Test link
              </a>
            </div>
          ) : null
        )}

        {canUpload && (
          value ? (
            safePreviewSrc ? (
              <div className="media-preview-strip">
                <div className="media-preview-main">
                  <MediaPreviewThumb
                    src={safePreviewSrc}
                    isAvatar={field === 'avatar'}
                    initialsFallback={previewInitials}
                  />
                  <div className="media-preview-copy">
                    <div className="media-preview-title">
                      <strong>{field === 'avatar' ? 'Avatar ready' : 'Image ready'}</strong>
                      <span className={isCloudinaryAsset ? 'badge new' : 'badge'}>
                        {isCloudinaryAsset ? 'Cloudinary' : 'External link'}
                      </span>
                    </div>
                    <small title={value}>{formatMediaSource(value)}</small>
                  </div>
                </div>

                <div className="media-preview-actions">
                  <a
                    href={safePreviewSrc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn ghost compact"
                    title="Open image in new tab"
                  >
                    <ExternalLink size={13} /> Open
                  </a>
                  {field !== 'avatar' && (
                    <>
                      <label
                        htmlFor={uploadId}
                        className={`btn ghost compact preview-replace-btn${uploading === field ? ' busy' : ''}`}
                      >
                        {uploading === field ? <Loader2 size={13} className="spin" /> : <Upload size={13} />}
                        <span>{uploading === field ? 'Uploading…' : 'Replace'}</span>
                      </label>
                      <input
                        id={uploadId}
                        type="file"
                        className="sr-only"
                        disabled={Boolean(uploading) || busy}
                        accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => {
                          uploadFile(field, e.target.files?.[0])
                          e.target.value = ''
                        }}
                      />
                    </>
                  )}
                </div>
              </div>
            ) : null
          ) : (
            <div className="upload-bar">
              {isImg && field === 'avatar' && previewInitials ? (
                <span className="upload-preview round initials">{previewInitials}</span>
              ) : (
                <span className="upload-placeholder-icon" aria-hidden="true">
                  <ImagePlus size={18} />
                </span>
              )}

              <div className="upload-actions">
                <label htmlFor={uploadId} className={`upload-btn${uploading === field ? ' busy' : ''}`}>
                  {uploading === field ? <Loader2 size={14} className="spin" /> : <Upload size={14} />}
                  <span>{uploading === field ? 'Uploading…' : 'Upload Photo'}</span>
                  <input
                    id={uploadId}
                    type="file"
                    className="sr-only"
                    disabled={Boolean(uploading) || busy}
                    accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => {
                      uploadFile(field, e.target.files?.[0])
                      e.target.value = ''
                    }}
                  />
                </label>

                <span className="upload-meta">JPG, PNG, WEBP, GIF · max 8 MB</span>
              </div>
            </div>
          )
        )}
      </div>
    )
  }

  return (
    <>
      <form className="panel editor glass" onSubmit={(e) => { e.preventDefault(); save() }}>
        <div className="panel-header">
          <div className="panel-title-wrap">
            {!isSingleton && onClose && (
              <button
                type="button"
                className="btn ghost compact editor-back"
                onClick={onClose}
                disabled={busy || Boolean(uploading)}
              >
                <ArrowLeft size={14} />
                <span>Back to {typeConfig?.label || 'list'}</span>
              </button>
            )}
            <h2>
              {isSocialLink
                ? (draft._id ? 'Edit Social Link' : 'New Social Link')
                : isSingleton
                  ? typeConfig?.label
                  : `${draft._id ? 'Edit' : 'New'} · ${typeConfig?.label}`}
              {isSingleton && <span className="badge" style={{ marginLeft: 8, verticalAlign: 'middle' }}>one per site</span>}
            </h2>
            <p className="section-desc">
              <Info size={13} />{' '}
              {isSocialLink ? 'Pick a platform and set the profile URL or email address.' : typeConfig?.desc}
            </p>
          </div>

          <div className="editor-tools">
            {isSingleton && (
              <SelectDropdown
                variant="compact"
                align="right"
                ariaLabel="Visibility status"
                value={draft.status || 'published'}
                onChange={(val) => setField('status', val)}
                options={VISIBILITY_OPTIONS}
              />
            )}
            {isDirty && (
              <button
                type="button"
                className="icon-btn small"
                onClick={discardEdits}
                disabled={busy || Boolean(uploading)}
                title="Discard unsaved changes"
                aria-label="Discard unsaved changes"
              >
                <RotateCcw size={15} />
              </button>
            )}
            {viewHref && (
              <a className="icon-btn small" href={viewHref} target="_blank" rel="noreferrer" title="View on site">
                <ExternalLink size={16} />
              </a>
            )}
            {!isSingleton && draft._id && (
              <button
                type="button"
                className="icon-btn small"
                onClick={duplicate}
                disabled={busy || Boolean(uploading)}
                title="Duplicate"
                aria-label="Duplicate entry"
              >
                <Copy size={16} />
              </button>
            )}
            {(!isSingleton || (isResume && draft._id)) && (
              <button
                type="button"
                className="icon-danger"
                onClick={remove}
                disabled={busy || Boolean(uploading)}
                aria-label="Delete entry"
                title={isResume ? 'Delete resume entry' : 'Move to Recovery Trash'}
              >
                <Trash2 size={17} />
              </button>
            )}
            <button
              type="submit"
              className="btn primary compact"
              disabled={busy || Boolean(uploading)}
            >
              {busy ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
              <span>{busy ? 'Saving…' : 'Save'}</span>
            </button>
          </div>
        </div>

        {isResume ? (
          <ResumeSection
            draft={draft}
            savedUrl={savedItemRef.current?.data?.url || ''}
            uploading={uploading === 'url'}
            busy={busy}
            onUploadFile={(file) => uploadFile('url', file)}
            onChangeField={(k, v) => setData(k, v)}
            onPreview={(url) => setResumePreviewUrl(url)}
            onDeleteResume={() => detachSavedField('url', 'Resume PDF')}
          />
        ) : (
          <>
            {isSingleton ? null : isSocialLink ? (
              <div className="fields">
                <div className="editor-field">
                  <span className="field-label">
                    <span>Quick Platform</span>
                    <em className="field-hint">Select one or customize below</em>
                  </span>
                  <div className="social-pills">
                    {SOCIAL_PLATFORMS.map((plat) => {
                      const isActive = String(draft.data?.platform || '').toLowerCase() === plat.toLowerCase()
                      return (
                        <button
                          key={plat}
                          type="button"
                          className={isActive ? 'social-pill active' : 'social-pill'}
                          onClick={() => selectSocialPlatform(plat)}
                        >
                          <SocialIcon platform={plat} size={14} />
                          <span>{plat}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="form-grid-2" style={{ marginBottom: 0 }}>
                  <label>
                    <span className="field-label">Title</span>
                    <input value={draft.title || ''} onChange={(e) => setField('title', e.target.value)} placeholder="e.g. GitHub or Email" />
                  </label>
                  <label>
                    <span className="field-label">Platform</span>
                    <input value={draft.data?.platform || ''} onChange={(e) => setData('platform', e.target.value)} placeholder="GitHub, LinkedIn, Email…" />
                  </label>
                  <label>
                    <span className="field-label">Status</span>
                    <SelectDropdown
                      ariaLabel="Status"
                      value={draft.status || 'published'}
                      onChange={(val) => setField('status', val)}
                      options={STATUS_OPTIONS}
                    />
                  </label>
                  <label>
                    <span className="field-label">Order</span>
                    <input type="number" min={0} value={draft.order ?? 0} onChange={(e) => setField('order', e.target.value)} />
                  </label>
                </div>

                {renderField('url')}
              </div>
            ) : isTestimonial ? (
              <div className="form-grid-meta">
                <label>
                  <span className="field-label">Status</span>
                  <SelectDropdown
                    ariaLabel="Status"
                    value={draft.status || 'published'}
                    onChange={(val) => setField('status', val)}
                    options={STATUS_OPTIONS}
                  />
                </label>
                <label>
                  <span className="field-label">Order</span>
                  <input type="number" min={0} value={draft.order ?? 0} onChange={(e) => setField('order', e.target.value)} />
                </label>
                <label className="toggle">
                  <input type="checkbox" checked={Boolean(draft.featured)} onChange={(e) => setField('featured', e.target.checked)} /> Featured
                </label>
              </div>
            ) : (
              <div className="form-grid-2">
                <label>
                  <span className="field-label">Title</span>
                  <input value={draft.title || ''} onChange={(e) => setField('title', e.target.value)} placeholder="A short name for this entry" />
                </label>
                <label>
                  <span className="field-label">Status</span>
                  <SelectDropdown
                    ariaLabel="Status"
                    value={draft.status || 'published'}
                    onChange={(val) => setField('status', val)}
                    options={STATUS_OPTIONS}
                  />
                </label>
                <label>
                  <span className="field-label">Order</span>
                  <input type="number" min={0} value={draft.order ?? 0} onChange={(e) => setField('order', e.target.value)} />
                </label>
                <label className="toggle">
                  <input type="checkbox" checked={Boolean(draft.featured)} onChange={(e) => setField('featured', e.target.checked)} /> Featured
                </label>
              </div>
            )}

            {isSocialLink ? null : isTestimonial ? (
              <div className="fields">
                <div className="form-grid-2" style={{ marginBottom: 0 }}>
                  {renderField('name')}
                  {renderField('role')}
                </div>
                {fields.filter((f) => f !== 'name' && f !== 'role').map(renderField)}
              </div>
            ) : (
              <div className="fields form-grid-singleton">
                {fields.map(renderField)}
              </div>
            )}
          </>
        )}
      </form>

      <ResumePreviewModal
        url={resumePreviewUrl}
        label={draft.data?.label || 'Resume Preview'}
        onClose={() => setResumePreviewUrl('')}
      />
    </>
  )
}
