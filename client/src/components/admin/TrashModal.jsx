import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArchiveRestore, FileText, Loader2, Mail, RotateCcw, Trash2, X } from 'lucide-react'
import { extractFileNameFromUrl } from './constants'

const KIND_LABELS = {
  content: 'Content Entry',
  message: 'Inbox Message',
  'media-field': 'Uploaded File',
}

function fmtDeletedDate(d) {
  if (!d) return ''
  try {
    return new Date(d).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export default function TrashModal({
  open,
  items = [],
  loading = false,
  onClose,
  onRestore,
  onPermanentDelete,
  onEmptyTrash,
}) {
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busyId) onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busyId, onClose])

  async function handleRestore(item) {
    if (busyId) return
    setBusyId(item._id)
    try {
      await onRestore?.(item)
    } finally {
      setBusyId('')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !busyId && onClose?.()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Recovery Trash"
            className="trash-modal glass"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
          >
            <div className="trash-header">
              <div className="trash-title-wrap">
                <span className="trash-header-icon"><ArchiveRestore size={20} /></span>
                <div>
                  <h3>Recovery Trash</h3>
                  <small>Restore accidentally deleted items or permanently purge files from Cloudinary.</small>
                </div>
              </div>
              <div className="trash-header-actions">
                {items.length > 0 && (
                  <button
                    type="button"
                    className="btn danger-soft compact"
                    disabled={Boolean(busyId)}
                    onClick={() => onEmptyTrash?.()}
                  >
                    <Trash2 size={14} /> Empty Trash
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn small"
                  disabled={Boolean(busyId)}
                  onClick={onClose}
                  aria-label="Close recovery modal"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="trash-body">
              {loading ? (
                <div className="empty">
                  <Loader2 size={18} className="spin" style={{ marginInline: 'auto', marginBottom: 8 }} />
                  Loading recovery items…
                </div>
              ) : !items.length ? (
                <div className="empty trash-empty">
                  <ArchiveRestore size={28} />
                  <strong>Recovery Trash is empty</strong>
                  <span>Deleted content entries, resume files, and messages appear here so you can undo mistakes safely.</span>
                </div>
              ) : (
                <div className="trash-list">
                  {items.map((item) => {
                    const isRestoring = busyId === item._id
                    const isMsg = item.kind === 'message'
                    const isFile = item.kind === 'media-field'
                    const detailLine = isFile
                      ? extractFileNameFromUrl(item.summary) || item.summary
                      : item.summary
                    return (
                      <div className="trash-row" key={item._id}>
                        <span className="trash-row-icon">
                          {isMsg ? <Mail size={16} /> : <FileText size={16} />}
                        </span>
                        <div className="trash-row-main">
                          <div className="trash-row-top">
                            <strong>{item.title || '(untitled)'}</strong>
                            <span className="badge">{item.contentType || KIND_LABELS[item.kind]}</span>
                          </div>
                          {detailLine && <small className="trash-row-summary" title={item.summary}>{detailLine}</small>}
                          <small className="trash-row-time">Deleted {fmtDeletedDate(item.deletedAt)}</small>
                        </div>
                        <div className="trash-row-actions">
                          <button
                            type="button"
                            className="btn ghost compact"
                            disabled={Boolean(busyId)}
                            onClick={() => handleRestore(item)}
                          >
                            {isRestoring ? <Loader2 size={13} className="spin" /> : <RotateCcw size={13} />}
                            <span>{isRestoring ? 'Restoring…' : 'Restore'}</span>
                          </button>
                          <button
                            type="button"
                            className="icon-danger small"
                            disabled={Boolean(busyId)}
                            title="Delete permanently"
                            aria-label={`Permanently delete ${item.title}`}
                            onClick={() => onPermanentDelete?.(item)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
