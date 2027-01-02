import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react'

export default function ConfirmDialog({ state, onClose }) {
  const [busy, setBusy] = useState(false)
  const [acked, setAcked] = useState(false)

  const open = Boolean(state?.open)
  const variant = state?.variant || 'danger'
  const requireAck = state?.requireAck || ''
  const details = Array.isArray(state?.details) ? state.details.filter((d) => d && d.value) : []

  useEffect(() => {
    if (!open) {
      setBusy(false)
      setAcked(false)
      return undefined
    }
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  async function handleConfirm() {
    if (busy || (requireAck && !acked)) return
    setBusy(true)
    try {
      await state.onConfirm?.()
      onClose()
    } catch {
      // Errors are surfaced via toast inside the caller; release dialog lock safely.
    } finally {
      setBusy(false)
    }
  }

  let Icon = ShieldAlert
  if (variant === 'primary') Icon = ShieldCheck
  else if (variant === 'warning') Icon = AlertTriangle
  const confirmBtnClass =
    variant === 'primary' ? 'btn primary compact' : 'btn danger compact'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop confirm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !busy && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            className="confirm-card glass"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
          >
            <div className={`confirm-icon ${variant}`}>
              <Icon size={26} />
            </div>
            <h3 id="confirm-dialog-title">{state.title}</h3>
            {state.message && <p className="confirm-message">{state.message}</p>}

            {details.length > 0 && (
              <dl className="confirm-details">
                {details.map((row) => (
                  <div className="confirm-detail-row" key={row.label}>
                    <dt>{row.label}</dt>
                    <dd title={String(row.value)}>{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {requireAck && (
              <label className="confirm-ack">
                <input
                  type="checkbox"
                  checked={acked}
                  disabled={busy}
                  onChange={(e) => setAcked(e.target.checked)}
                />
                <span>{requireAck}</span>
              </label>
            )}

            <div className="confirm-actions">
              <button
                type="button"
                className="btn ghost compact"
                disabled={busy}
                onClick={onClose}
              >
                {state.cancelLabel || 'Cancel'}
              </button>
              <button
                type="button"
                className={confirmBtnClass}
                disabled={busy || Boolean(requireAck && !acked)}
                onClick={handleConfirm}
              >
                {busy && <Loader2 size={14} className="spin" />}
                <span>{busy ? (state.busyLabel || 'Working…') : (state.confirmLabel || 'Confirm')}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
