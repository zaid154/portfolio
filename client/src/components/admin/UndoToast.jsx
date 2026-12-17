import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { Loader2, RotateCcw } from 'lucide-react'

export default function UndoToast({ toastId, message, onUndo }) {
  const [busy, setBusy] = useState(false)

  async function handleUndo() {
    if (busy) return
    setBusy(true)
    try {
      await onUndo?.()
      toast.dismiss(toastId)
    } catch {
      setBusy(false)
    }
  }

  return (
    <div className="undo-toast">
      <span className="undo-toast-text">{message}</span>
      <button
        type="button"
        className="undo-toast-btn"
        disabled={busy}
        onClick={handleUndo}
      >
        {busy ? <Loader2 size={13} className="spin" /> : <RotateCcw size={13} />}
        <span>{busy ? 'Restoring…' : 'Undo'}</span>
      </button>
    </div>
  )
}
