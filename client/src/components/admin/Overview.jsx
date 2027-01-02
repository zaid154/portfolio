import { BarChart3, FileStack, Mail, Info, ArchiveRestore } from 'lucide-react'
import { OverviewMsgsSkeleton } from '../../components/common/Skeletons'

export default function Overview({ stats, messages, loading, goView, openTrash }) {
  const recent = messages.slice(0, 5)
  const cards = [
    { icon: BarChart3, value: stats.sections, label: 'Active sections', to: 'profile' },
    { icon: FileStack, value: stats.entries, label: 'Content entries', to: 'showcase' },
    { icon: Mail, value: stats.unread, label: 'New messages', to: 'messages' },
  ]
  return (
    <div className="overview">
      <div className="admin-stats">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <button className="admin-stat-card glass" key={c.label} onClick={() => goView(c.to)}>
              <span className="admin-stat-icon"><Icon size={22} /></span>
              <div><strong>{c.value}</strong><span>{c.label}</span></div>
            </button>
          )
        })}
      </div>

      <section className="panel glass">
        <div className="panel-header">
          <div className="panel-title-wrap">
            <h2>Recent messages</h2>
            <p className="section-desc"><Info size={13} /> Latest enquiries from your contact form.</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {stats.trash > 0 && openTrash && (
              <button className="btn ghost compact" onClick={openTrash}>
                <ArchiveRestore size={14} /> Recovery ({stats.trash})
              </button>
            )}
            <button className="btn ghost compact" onClick={() => goView('messages')}>Open inbox</button>
          </div>
        </div>
        <div className="overview-messages">
          {recent.map((m) => (
            <button className="overview-message" key={m._id} onClick={() => goView('messages')}>
              <span className="overview-message-text">
                <strong>{m.subject}</strong>
                <small>{m.name} · {m.email}</small>
              </span>
              <span className={m.status === 'new' ? 'badge new' : 'badge'}>{m.status}</span>
            </button>
          ))}
          {!loading && !recent.length && <div className="empty">No messages yet — enquiries from your contact form will show here.</div>}
          {loading && <OverviewMsgsSkeleton count={3} />}
        </div>
      </section>
    </div>
  )
}
