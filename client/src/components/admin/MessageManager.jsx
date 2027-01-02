import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { Search, X, Mail, Trash2 } from 'lucide-react'
import { api, getErrorMessage } from '../../services/apiClient'
import { OverviewMsgsSkeleton } from '../../components/common/Skeletons'
import { MESSAGE_FILTER_OPTIONS, MESSAGE_STATUS_OPTIONS } from './constants'
import SelectDropdown from './SelectDropdown'
import { showUndoToast } from './adminToast'

export default function MessageManager({
  messages,
  loading,
  reload,
  onMessagesChange,
  askConfirm,
  onRestoreTrash,
  onTrashChanged,
}) {
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [open, setOpen] = useState(null)
  const [updatingId, setUpdatingId] = useState('')

  const filtered = messages.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false
    if (!q) return true
    return `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q.toLowerCase())
  })
  const unread = messages.filter((m) => m.status === 'new').length

  async function update(id, status, { silent = false } = {}) {
    if (updatingId === id) return
    const prev = messages
    setUpdatingId(id)
    onMessagesChange?.((cur) => cur.map((m) => (m._id === id ? { ...m, status } : m)))
    try {
      await api.put(`/admin/messages/${id}`, { status })
      if (!silent) toast.success(`Marked message as ${status}`)
    } catch (err) {
      onMessagesChange?.(prev)
      setOpen((cur) => (cur && cur._id === id ? prev.find((m) => m._id === id) || cur : cur))
      toast.error(getErrorMessage(err))
    } finally {
      setUpdatingId('')
    }
  }

  function openMsg(m) {
    if (m.status === 'new') {
      update(m._id, 'read', { silent: true })
      setOpen({ ...m, status: 'read' })
    } else {
      setOpen(m)
    }
  }

  function remove(m) {
    askConfirm({
      variant: 'danger',
      title: 'Delete this message?',
      message: 'This message will be moved to Recovery Trash so you can restore it or permanently delete it later.',
      details: [
        { label: 'From', value: m.name || 'Anonymous' },
        { label: 'Email', value: m.email || '—' },
        { label: 'Subject', value: m.subject || 'Untitled' },
      ],
      confirmLabel: 'Move to Trash',
      busyLabel: 'Removing…',
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/admin/messages/${m._id}`)
          const trashId = data?.trashItem?._id
          setOpen(null)
          onTrashChanged?.()
          reload()
          if (trashId && onRestoreTrash) {
            showUndoToast({
              message: `Message “${m.subject}” moved to Recovery`,
              onUndo: () => onRestoreTrash(trashId),
            })
          } else {
            toast.success('Moved message to Recovery Trash')
          }
        } catch (err) {
          toast.error(getErrorMessage(err))
          throw err
        }
      },
    })
  }

  const fmtDate = (d) => {
    if (!d) return ''
    try {
      return new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    } catch {
      return ''
    }
  }

  return (
    <section className="messages">
      <div className="message-toolbar">
        <span className="message-count">
          {filtered.length} of {messages.length} message{messages.length === 1 ? '' : 's'}
          {unread ? <> · <em>{unread} new</em></> : null}
        </span>
        <div className="message-controls">
          <SelectDropdown
            variant="compact"
            align="right"
            ariaLabel="Filter messages by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={MESSAGE_FILTER_OPTIONS}
          />
          <div className="search-box">
            <Search size={15} />
            <input aria-label="Search messages" placeholder="Search messages" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="message-list">
        {filtered.map((m) => (
          <button className={m.status === 'new' ? 'message-row unread' : 'message-row'} key={m._id} onClick={() => openMsg(m)}>
            <span className="message-avatar">{(m.name || '?').trim().charAt(0).toUpperCase()}</span>
            <span className="message-row-main">
              <span className="message-row-name">
                {m.name || 'Anonymous'}
                {m.status === 'new' && <span className="message-unread-dot" title="Unread" />}
                {m.status === 'archived' && <span className="badge" style={{ marginLeft: 4 }}>archived</span>}
              </span>
              <span className="message-row-subject">{m.subject}</span>
            </span>
            <span className="message-row-date">{fmtDate(m.createdAt)}</span>
          </button>
        ))}
        {!loading && !filtered.length && (
          <div className="empty">
            {q || statusFilter !== 'all'
              ? 'No matching messages for your current filter.'
              : 'No messages yet — enquiries from your contact form will appear here.'}
          </div>
        )}
        {loading && <OverviewMsgsSkeleton count={4} />}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div
              className="message-modal glass"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
            >
              <button className="message-modal-close" onClick={() => setOpen(null)} aria-label="Close">
                <X size={18} />
              </button>
              <div className="message-modal-header">
                <span className="message-avatar large">{(open.name || '?').trim().charAt(0).toUpperCase()}</span>
                <div className="message-modal-sender">
                  <strong>{open.name || 'Anonymous'}</strong>
                  <a href={`mailto:${open.email}`} className="message-email">{open.email}</a>
                </div>
                {open.createdAt && <span className="message-date">{fmtDate(open.createdAt)}</span>}
              </div>
              <h2 className="message-modal-subject">{open.subject}</h2>
              <p className="message-modal-body">{open.message}</p>
              <div className="message-modal-actions">
                <a className="btn primary compact" href={`mailto:${open.email}?subject=Re: ${encodeURIComponent(open.subject)}`}>
                  <Mail size={15} /> Reply
                </a>
                <SelectDropdown
                  variant="compact"
                  align="left"
                  ariaLabel="Message status"
                  disabled={updatingId === open._id}
                  value={open.status}
                  onChange={(val) => {
                    update(open._id, val)
                    setOpen((cur) => (cur ? { ...cur, status: val } : cur))
                  }}
                  options={MESSAGE_STATUS_OPTIONS}
                />
                <button className="btn danger compact message-modal-delete" onClick={() => remove(open)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
