import { useState } from 'react'
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react'
import { sanitizeHref } from '../../utils/url'
import { extractFileNameFromUrl } from './constants'

export default function ResumeSection({
  draft,
  savedUrl = '',
  uploading = false,
  busy = false,
  onUploadFile,
  onChangeField,
  onPreview,
  onDeleteResume,
}) {
  const [dragOver, setDragOver] = useState(false)

  const url = String(draft?.data?.url || '')
  const label = String(draft?.data?.label ?? '')
  const safeUrl = sanitizeHref(url, { allowMailto: false })
  const fileName = extractFileNameFromUrl(url)
  const isCloudinary = /res\.cloudinary\.com/i.test(url)
  const extMatch = /\.([a-z0-9]{2,5})($|\?)/i.exec(fileName || url)
  const fileBadge = extMatch ? extMatch[1].toUpperCase() : 'LINK'
  const isHidden = (draft?.status || 'published') !== 'published'
  const isReplacedPendingSave = Boolean(savedUrl && url && savedUrl !== url)
  const uploadInputId = 'upload-resume-pdf'

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    if (uploading || busy) return
    const file = e.dataTransfer?.files?.[0]
    if (file) onUploadFile?.(file)
  }

  return (
    <div className="resume-manager">
      <div
        className={`resume-card${dragOver ? ' drag-over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {url ? (
          <>
            <div className="resume-card-top">
              <div className="resume-file-meta">
                <span className="resume-file-icon">
                  <FileText size={20} />
                </span>
                <div className="resume-file-text">
                  <div className="resume-file-title">
                    <strong title={url}>{fileName || 'Uploaded Resume'}</strong>
                    <span className="badge">{fileBadge}</span>
                    {isCloudinary && <span className="badge new">Cloudinary</span>}
                    {isReplacedPendingSave && <span className="badge warn">Pending Save</span>}
                  </div>
                  <small>
                    {isReplacedPendingSave
                      ? 'New resume staged — click Save to update live site and remove the old file.'
                      : 'Active resume stored for the public download button.'}
                  </small>
                </div>
              </div>

              <div className="resume-card-actions">
                {safeUrl && (
                  <>
                    <button
                      type="button"
                      className="btn ghost compact"
                      onClick={() => onPreview?.(safeUrl)}
                      disabled={uploading || busy}
                    >
                      <Eye size={14} /> Preview
                    </button>
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn ghost compact"
                    >
                      <ExternalLink size={14} /> Open
                    </a>
                  </>
                )}

                <label
                  htmlFor={uploadInputId}
                  className={`btn ghost compact resume-replace-btn${uploading ? ' busy' : ''}`}
                >
                  {uploading ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />}
                  <span>{uploading ? 'Uploading…' : 'Replace PDF'}</span>
                </label>

                <button
                  type="button"
                  className="btn danger-soft compact"
                  disabled={uploading || busy}
                  onClick={onDeleteResume}
                >
                  <Trash2 size={14} /> Delete Resume
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="resume-empty-drop">
            <div className="resume-empty-icon">
              {uploading ? <Loader2 size={24} className="spin" /> : <Upload size={24} />}
            </div>
            <div className="resume-empty-copy">
              <strong>No resume uploaded yet</strong>
              <span>Drag and drop a PDF/DOC/DOCX here, upload from your device, or paste an external resume URL below.</span>
            </div>
            <label
              htmlFor={uploadInputId}
              className={`upload-btn${uploading ? ' busy' : ''}`}
            >
              <Upload size={14} />
              <span>{uploading ? 'Uploading to Cloudinary…' : 'Upload Resume PDF'}</span>
            </label>
          </div>
        )}

        <input
          id={uploadInputId}
          type="file"
          className="sr-only"
          disabled={uploading || busy}
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onUploadFile?.(file)
            e.target.value = ''
          }}
        />
      </div>

      <div className="form-grid-2" style={{ marginBottom: 0 }}>
        <div className="editor-field">
          <label htmlFor="field-resume-url" className="field-label">
            <span>Resume file / external link</span>
          </label>
          <input
            id="field-resume-url"
            value={url}
            onChange={(e) => onChangeField?.('url', e.target.value)}
            placeholder="https://res.cloudinary.com/.../resume.pdf"
          />
          <span className="field-helper">Cloudinary URL or direct PDF link</span>
        </div>

        <div className="editor-field">
          <label htmlFor="field-resume-label" className="field-label">
            <span>Button label</span>
          </label>
          <input
            id="field-resume-label"
            value={label}
            onChange={(e) => onChangeField?.('label', e.target.value)}
            placeholder="Download Resume"
          />
          <span className="field-helper">Shown on Hero download button</span>
        </div>
      </div>

      <div className="resume-live-bar">
        <span className="resume-live-title">Public button preview:</span>
        {safeUrl && !isHidden ? (
          <span className="btn ghost resume-live-pill">
            <Download size={13} />
            <span>{label || 'Resume'}</span>
          </span>
        ) : (
          <span className="resume-hidden-note">
            {isHidden ? 'Hidden — visitors will not see a resume button.' : 'Upload or link a resume to display the button on your site.'}
          </span>
        )}
      </div>
    </div>
  )
}
