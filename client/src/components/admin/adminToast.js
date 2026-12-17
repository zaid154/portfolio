import { createElement } from 'react'
import { toast } from 'react-hot-toast'
import UndoToast from './UndoToast'

export function showUndoToast({ message, onUndo, duration = 8000 }) {
  return toast(
    (t) => createElement(UndoToast, { toastId: t.id, message, onUndo }),
    { duration }
  )
}
