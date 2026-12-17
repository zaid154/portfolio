import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'
import { FileStack, Plus, Info, ExternalLink, Copy, Trash2, Save, Upload, Sparkles, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react'
import { api, getErrorMessage } from '../../lib/api'
import { contentTypes } from '../../lib/contentTypes'
import { initials } from '../../lib/site'
import { detectProfilePlatform, isEmailAddress, sanitizeHref, sanitizeImageSrc, stripMailto } from '../../lib/url'
import { SOCIAL_PLATFORMS, TYPE_ICONS, TYPE_TO_ANCHOR, FIELD_META, MULTILINE, IMAGE_FIELDS } from './constants'
import { SocialIcon } from '../ui'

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

export default function Editor({ item, activeType, onSaved, onDeleted, onNew, onDirty, askConfirm }) {
  const typeKey = item?.type || activeType
  const typeConfig = contentTypes.find((t) => t.key === typeKey)
  const [draft, setDraft] = useState(item)
  const [uploading, setUploading] = useState('')
  const [fetchingAvatar, setFetchingAvatar] = useState(false)
  const [avatarStatus, setAvatarStatus] = useState(null)
  const [busy, setBusy] = useState(false)
  const originalRef = useRef()
  const lastFetchedUrlRef = useRef('')
  const lastAutoAvatarRef = useRef('')
  const pendingUploadsRef = useRef(new Map())

  useEffect(() => {
    setDraft(item)
    originalRef.current = JSON.stringify(item)
    lastFetchedUrlRef.current = ''
    lastAutoAvatarRef.current = ''
    setAvatarStatus(null)
    pendingUploadsRef.current = new Map()
  }, [item])
  useEffect(() => {
    onDirty?.(originalRef.current !== undefined && JSON.stringify(draft) !== originalRef.current)
  }, [draft, onDirty])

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
    const Icon = TYPE_ICONS[activeType] || FileStack
    return (
      <section className="panel editor glass editor-empty">
        <div className="ee-icon"><Icon size={30} /></div>
        <h3>{typeConfig?.label}</h3>
        <p>{typeConfig?.desc}</p>
        <p className="ee-hint">Pick an entry from the left to edit it, or add a new one.</p>
        {!(typeConfig?.singleton) && <button className="btn primary compact" onClick={onNew}><Plus size={15} /> New {typeConfig?.label} entry</button>}
      </section>
    )
  }

  const setField = (k, v) => setDraft({ ...draft, [k]: v })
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

  async function save() {
    if (busy) return
    const resolvedTitle = (draft.title || (typeKey === 'testimonial' ? draft.data?.name : '') || '').trim()
    if (!resolvedTitle) { toast.error(typeKey === 'testimonial' ? 'Please add a Name or Title first' : 'Please add a title first'); return }
    const nextData = { ...(draft.data || {}) }
    if (typeKey === 'socialLink' && typeof nextData.url === 'string') {
      const rawSocialUrl = nextData.url.trim()
      const isEmailLink =
        String(nextData.platform || '').toLowerCase().includes('email') ||
        /^mailto:/i.test(rawSocialUrl) ||
        isEmailAddress(rawSocialUrl)
      nextData.url = isEmailLink ? stripMailto(rawSocialUrl) : rawSocialUrl
    }
    setBusy(true)
    const payload = {
      type: draft.type || activeType,
      title: resolvedTitle,
      status: draft.status || 'published',
      order: Number(draft.order || 0),
      featured: Boolean(draft.featured),
      data: nextData,
      media: draft.media || {},
    }
    try {
      if (draft._id) await api.put(`/admin/content/${draft._id}`, payload)
      else await api.post('/admin/content', payload)
      pendingUploadsRef.current.clear()
      originalRef.current = JSON.stringify(draft)
      toast.success('Saved')
      onSaved()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function remove() {
    if (!draft._id) return onDeleted()
    askConfirm({
      title: 'Delete this entry?',
      message: `“${draft.title || 'Untitled'}” will be permanently removed from ${typeConfig?.label}.`,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        try { await api.delete(`/admin/content/${draft._id}`); toast.success('Deleted'); onDeleted() }
        catch (err) { toast.error(getErrorMessage(err)) }
      },
    })
  }

  async function duplicate() {
    setBusy(true)
    try {
      await api.post('/admin/content', {
        type: draft.type || activeType,
        title: `${draft.title || 'Untitled'} (copy)`,
        status: 'draft',
        order: Number(draft.order || 0) + 1,
        featured: false,
        data: draft.data || {},
      })
      toast.success('Duplicated (as draft)')
      onSaved()
    } catch (err) { toast.error(getErrorMessage(err)) } finally { setBusy(false) }
  }

  async function uploadFile(field, file) {
    if (!file) return
    const isResumeField = typeKey === 'resume' && field === 'url'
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
      toast.success('Uploaded to Cloudinary')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUploading('')
    }
  }

  const isTestimonial = typeKey === 'testimonial'
  const isSocialLink = typeKey === 'socialLink'
  const isSingleton = Boolean(typeConfig?.singleton)
  const fields = typeConfig?.fields || []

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
    const value = draft.data?.[field] || ''
    const isImg = IMAGE_FIELDS.includes(field)
    const isPdf = typeKey === 'resume' && field === 'url'
    const isSocialUrl = isSocialLink && field === 'url'
    const canUpload = isImg || isPdf
    const isFullWidth =
      isSingleton &&
      (MULTILINE.includes(field) ||
        isImg ||
        isPdf ||
        (typeKey === 'seo' && field === 'description') ||
        field === 'footerText')
    const isColorField = field === 'accentColor'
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
      : (meta.placeholder || resolvedHint || '')
    const previewInitials = isTestimonial
      ? initials(draft.data?.name || draft.title || '?')
      : ''
    const hasValidAvatar = Boolean(sanitizeImageSrc(draft.data?.avatar))
    const normalizedProfile = field === 'profileUrl' ? normalizeProfileInputUrl(value) : ''
    const detectedPlatform = normalizedProfile ? detectProfilePlatform(normalizedProfile) : null
    const showFetchBtn = field === 'profileUrl' && Boolean(normalizedProfile) && (!hasValidAvatar || fetchingAvatar)
    const showStatus =
      field === 'profileUrl' &&
      Boolean(avatarStatus) &&
      (avatarStatus.tone === 'loading' ||
        avatarStatus.tone === 'ok' ||
        (avatarStatus.tone === 'warn' && !hasValidAvatar))

    return (
      <div className={isFullWidth ? 'editor-field full' : 'editor-field'} key={field}>
        <label htmlFor={inputId} className="field-label">
          <span>{resolvedLabel}</span>
          {detectedPlatform && (
            <span className="fetch-platform-tag">{detectedPlatform.label}</span>
          )}
          {resolvedHint && <em className="field-hint">{resolvedHint}</em>}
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
              className="input-clear-x"
              aria-label={`Clear ${resolvedLabel}`}
              title={`Clear ${resolvedLabel}`}
              onClick={() => {
                if (canUpload) cleanupPendingUpload(field)
                setData(field, '')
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
            type={isEmailSocial ? 'email' : 'text'}
            value={displayValue}
            onChange={(e) => setData(field, isEmailSocial ? stripMailto(e.target.value) : e.target.value)}
            placeholder={placeholder}
          />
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
            <div className="media-preview-strip">
              <a
                href={sanitizeHref(value, { allowMailto: false })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn ghost sm"
              >
                <ExternalLink size={13} /> Test link
              </a>
            </div>
          ) : null
        )}

        {canUpload && (
          value ? (
            isImg && sanitizeImageSrc(value) ? (
              <div className="media-preview-strip">
                <img className={`upload-preview${field === 'avatar' ? ' round' : ''}`} src={sanitizeImageSrc(value)} alt="preview" />
                <span>{field === 'avatar' ? 'Avatar preview ready' : 'Image preview ready'}</span>
              </div>
            ) : isPdf && sanitizeHref(value, { allowMailto: false }) ? (
              <div className="media-preview-strip">
                <a
                  href={sanitizeHref(value, { allowMailto: false })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn ghost sm"
                >
                  <ExternalLink size={13} /> Open current resume
                </a>
              </div>
            ) : null
          ) : (
            <div className="upload-bar">
              {isImg && field === 'avatar' && previewInitials && (
                <span className="upload-preview round initials">{previewInitials}</span>
              )}

              <div className="upload-actions">
                <label htmlFor={uploadId} className={`upload-btn${uploading === field ? ' busy' : ''}`}>
                  <Upload size={14} />
                  <span>{uploading === field ? 'Uploading…' : isPdf ? 'Upload Resume' : 'Upload Photo'}</span>
                  <input
                    id={uploadId}
                    type="file"
                    className="sr-only"
                    disabled={uploading === field}
                    accept={
                      isPdf
                        ? '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                        : '.jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif'
                    }
                    onChange={(e) => {
                      uploadFile(field, e.target.files?.[0])
                      e.target.value = ''
                    }}
                  />
                </label>

                <span className="upload-meta">
                  {isPdf ? 'PDF, DOC, DOCX · max 10 MB' : 'JPG, PNG, WEBP, GIF · max 8 MB'}
                </span>
              </div>
            </div>
          )
        )}
      </div>
    )
  }

  return (
    <form className="panel editor glass" onSubmit={(e) => { e.preventDefault(); save() }}>
      <div className="panel-head">
        <div className="panel-title-wrap">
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
            <select
              className="status-select-compact"
              aria-label="Visibility status"
              value={draft.status || 'published'}
              onChange={(e) => setField('status', e.target.value)}
            >
              <option value="published">Visible</option>
              <option value="draft">Hidden</option>
            </select>
          )}
          {viewHref && <a className="icon-btn sm" href={viewHref} target="_blank" rel="noreferrer" title="View on site"><ExternalLink size={16} /></a>}
          {!isSingleton && draft._id && <button type="button" className="icon-btn sm" onClick={duplicate} disabled={busy} title="Duplicate"><Copy size={16} /></button>}
          {!isSingleton && <button type="button" className="icon-danger" onClick={remove} aria-label="Delete" title="Delete"><Trash2 size={17} /></button>}
          <button type="submit" className="btn primary compact" disabled={busy}><Save size={15} /> {busy ? 'Saving…' : 'Save'}</button>
        </div>
      </div>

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

          <div className="grid2" style={{ marginBottom: 0 }}>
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
              <select value={draft.status || 'published'} onChange={(e) => setField('status', e.target.value)}>
                <option value="published">published (visible)</option>
                <option value="draft">draft (hidden)</option>
              </select>
            </label>
            <label>
              <span className="field-label">Order</span>
              <input type="number" min={0} value={draft.order ?? 0} onChange={(e) => setField('order', e.target.value)} />
            </label>
          </div>

          {renderField('url')}
        </div>
      ) : isTestimonial ? (
        <div className="grid-meta">
          <label><span className="field-label">Status</span><select value={draft.status || 'published'} onChange={(e) => setField('status', e.target.value)}><option value="published">published (visible)</option><option value="draft">draft (hidden)</option></select></label>
          <label><span className="field-label">Order</span><input type="number" value={draft.order || 0} onChange={(e) => setField('order', e.target.value)} /></label>
          <label className="toggle"><input type="checkbox" checked={Boolean(draft.featured)} onChange={(e) => setField('featured', e.target.checked)} /> Featured</label>
        </div>
      ) : (
        <div className="grid2">
          <label><span className="field-label">Title</span><input value={draft.title || ''} onChange={(e) => setField('title', e.target.value)} placeholder="A short name for this entry" /></label>
          <label><span className="field-label">Status</span><select value={draft.status || 'published'} onChange={(e) => setField('status', e.target.value)}><option value="published">published (visible)</option><option value="draft">draft (hidden)</option></select></label>
          <label><span className="field-label">Order</span><input type="number" value={draft.order || 0} onChange={(e) => setField('order', e.target.value)} /></label>
          <label className="toggle"><input type="checkbox" checked={Boolean(draft.featured)} onChange={(e) => setField('featured', e.target.checked)} /> Featured</label>
        </div>
      )}

      {isSocialLink ? null : isTestimonial ? (
        <div className="fields">
          <div className="grid2" style={{ marginBottom: 0 }}>
            {renderField('name')}
            {renderField('role')}
          </div>
          {fields.filter((f) => f !== 'name' && f !== 'role').map(renderField)}
        </div>
      ) : (
        <div className={isSingleton ? 'fields singleton-grid' : 'fields'}>
          {fields.map(renderField)}
        </div>
      )}
    </form>
  )
}
