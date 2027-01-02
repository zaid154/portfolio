import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, ExternalLink, FileText, X } from 'lucide-react'
import { sanitizeHref } from '../../utils/url'
import { extractFileNameFromUrl } from './constants'

export default function ResumePreviewModal({ url, label = 'Resume', onClose }) {
  const safeUrl = sanitizeHref(url, { allowMailto: false })
  const fileName = extractFileNameFromUrl(safeUrl)
  const isPdf = /\.pdf($|\?)/i.test(safeUrl) || /\/raw\/upload\/.*\.pdf/i.test(safeUrl)

  useEffect(() => {
    if (!safeUrl) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [safeUrl, onClose])

  return (
    <AnimatePresence>
      {safeUrl && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Resume preview"
            className="resume-preview-modal glass"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
          >
            <div className="resume-preview-header">
              <div className="resume-preview-title">
                <span className="resume-preview-icon"><FileText size={18} /></span>
                <div>
                  <h3>{label || 'Resume Preview'}</h3>
                  <small title={safeUrl}>{fileName}</small>
                </div>
              </div>
              <div className="resume-preview-actions">
                <a
                  href={safeUrl}
                  download={fileName || 'resume.pdf'}
                  className="btn ghost compact"
                >
                  <Download size={14} /> Download
                </a>
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn primary compact"
                >
                  <ExternalLink size={14} /> Open in Tab
                </a>
                <button
                  type="button"
                  className="icon-btn small"
                  onClick={onClose}
                  aria-label="Close resume preview"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {isPdf ? (
              <div className="resume-preview-frame-wrap">
                <iframe
                  src={safeUrl}
                  title="Resume PDF Preview"
                  className="resume-preview-frame"
                />
              </div>
            ) : (
              <div className="resume-preview-fallback">
                <FileText size={34} />
                <h4>Direct preview unavailable for this file link</h4>
                <p>
                  Browsers only render PDF files inline. Use <b>Open in Tab</b> or <b>Download</b> above to inspect this document.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
