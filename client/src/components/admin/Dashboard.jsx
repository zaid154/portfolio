import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import {
  LayoutDashboard, LogOut, Mail, Menu, Plus, Search, X, Quote,
  FileStack, Info, Sun, MoonStar, ChevronUp, ChevronDown, Eye, EyeOff, UserCog, ArrowUpRight,
  User, FolderGit2, Briefcase, Share2, Settings, ArchiveRestore,
} from 'lucide-react'
import { api, getErrorMessage } from '../../lib/api'
import { clearAuthSession } from '../../lib/authSession'
import { clearSiteCache } from '../../lib/hooks'
import { contentTypes } from '../../lib/contentTypes'
import { initials } from '../../lib/site'
import { TYPE_ICONS, CONTENT_GROUPS, formatSocialTarget, rowThumb } from './constants'
import { SocialIcon } from '../icons/SocialIcons'
import { ListRowsSkeleton } from '../Skeletons'
import Overview from './Overview'
import Editor from './Editor'
import MessageManager from './MessageManager'
import ConfirmDialog from './ConfirmDialog'
import Account from './Account'
import TrashModal from './TrashModal'

const GROUP_ICONS = {
  profile: User,
  showcase: FolderGit2,
  career: Briefcase,
  links: Share2,
  settings: Settings,
}

export default function Dashboard({ theme, toggleTheme }) {
  const [items, setItems] = useState([])
  const [messages, setMessages] = useState([])
  const [trashItems, setTrashItems] = useState([])
  const [trashOpen, setTrashOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('overview')
  const [activeType, setActiveType] = useState('hero')
  const [editing, setEditing] = useState(null)
  const [sideOpen, setSideOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [confirm, setConfirm] = useState({ open: false })
  const [busyRowId, setBusyRowId] = useState('')
  const dirtyRef = useRef(false)
  const discardCleanupRef = useRef(null)
  const autoOpenedTypeRef = useRef('')
  const navigate = useNavigate()

  const askConfirm = useCallback((cfg) => setConfirm({ open: true, ...cfg }), [])
  const setDirty = useCallback((d) => { dirtyRef.current = d }, [])
  const registerDiscard = useCallback((fn) => { discardCleanupRef.current = fn }, [])

  const guard = useCallback((action) => {
    if (dirtyRef.current) {
      askConfirm({
        variant: 'warning',
        title: 'Discard unsaved changes?',
        message: 'You have unsaved edits in the open form. Leaving now will discard them and clean up any uncommitted uploads.',
        confirmLabel: 'Discard Changes',
        onConfirm: async () => {
          await discardCleanupRef.current?.()
          dirtyRef.current = false
          action()
        },
      })
    } else {
      action()
    }
  }, [askConfirm])

  const loadTrash = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/trash')
      setTrashItems(data.items || [])
    } catch {
      // Trash count is non-blocking on initial boot
    }
  }, [])

  const load = useCallback(async () => {
    try {
      const [c, m, t] = await Promise.all([
        api.get('/admin/content'),
        api.get('/admin/messages'),
        api.get('/admin/trash').catch(() => ({ data: { items: [] } })),
      ])
      setItems(c.data.items || [])
      setMessages(m.data.items || [])
      setTrashItems(t.data.items || [])
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Esc closes the mobile sidebar
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSideOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const activeGroup = CONTENT_GROUPS.find((g) => g.id === view)
  const active = contentTypes.find((t) => t.key === activeType)
  const typed = useMemo(
    () =>
      items
        .filter((i) => i.type === activeType)
        .sort((a, b) => {
          const aPub = a.status === 'published' ? 0 : 1
          const bPub = b.status === 'published' ? 0 : 1
          if (aPub !== bPub) return aPub - bPub
          return (a.order ?? 0) - (b.order ?? 0)
        }),
    [items, activeType]
  )
  const visible = query
    ? typed.filter((i) => `${i.title} ${JSON.stringify(i.data || {})}`.toLowerCase().includes(query.toLowerCase()))
    : typed
  const singletonFull = active?.singleton && typed.length >= 1
  const isSingletonView = Boolean(active?.singleton && typed.length === 1)
  const stats = useMemo(() => {
    const knownTypes = new Set(contentTypes.map((t) => t.key))
    const activeItems = items.filter((i) => knownTypes.has(i.type))
    return {
      sections: new Set(activeItems.map((i) => i.type)).size,
      entries: activeItems.length,
      unread: messages.filter((m) => m.status === 'new').length,
      testimonials: items.filter((i) => i.type === 'testimonial').length,
      trash: trashItems.length,
    }
  }, [items, messages, trashItems])

  // Auto-open singletons, and auto-select the first entry when opening a populated
  // list tab (e.g. Skills, Projects, Things I Love) so the right panel isn't empty space.
  useEffect(() => {
    if (!activeGroup && view !== 'testimonials') {
      autoOpenedTypeRef.current = ''
      return
    }
    if (dirtyRef.current) return
    if (active?.singleton && typed.length === 1) {
      if (!editing || editing._id !== typed[0]._id || editing.type !== activeType) {
        setEditing(typed[0])
      }
      autoOpenedTypeRef.current = activeType
      return
    }
    if (!active?.singleton && typed.length > 0 && autoOpenedTypeRef.current !== activeType && !editing) {
      setEditing(typed[0])
      autoOpenedTypeRef.current = activeType
    }
  }, [activeGroup, view, active?.singleton, activeType, typed, editing])

  function logout() {
    guard(async () => {
      try {
        await api.post('/auth/logout')
      } catch {
        // Ignore network errors so local logout always succeeds.
      }
      clearAuthSession()
      navigate('/admin')
    })
  }
  function goView(v) {
    guard(() => {
      const target = v === 'content' ? 'showcase' : v
      const group = CONTENT_GROUPS.find((g) => g.id === target)
      if (target === 'testimonials') {
        setActiveType('testimonial')
      } else if (group) {
        setActiveType(group.keys[0])
      }
      setView(target)
      setEditing(null)
      autoOpenedTypeRef.current = ''
      setQuery('')
      setSideOpen(false)
      dirtyRef.current = false
    })
  }
  function selectType(key) {
    guard(() => {
      const ownerGroup = CONTENT_GROUPS.find((g) => g.keys.includes(key))
      setActiveType(key)
      setView(key === 'testimonial' ? 'testimonials' : (ownerGroup?.id || 'showcase'))
      setEditing(null)
      autoOpenedTypeRef.current = ''
      setQuery('')
      setSideOpen(false)
      dirtyRef.current = false
    })
  }
  function selectEntry(item) { guard(() => setEditing(item)) }
  function newEntry() {
    guard(() => {
      const defaultData = activeType === 'resume' ? { label: 'Download Resume', url: '' } : {}
      const defaultTitle = active?.singleton ? (active.label || activeType) : ''
      setEditing({
        type: activeType,
        title: defaultTitle,
        status: 'published',
        order: active?.singleton ? 1 : typed.length,
        featured: false,
        data: defaultData,
        media: {},
      })
    })
  }

  function reloadAfterMutation() {
    clearSiteCache()
    load()
  }

  const restoreFromTrash = useCallback(async (trashIdOrItem) => {
    const id = typeof trashIdOrItem === 'string' ? trashIdOrItem : trashIdOrItem?._id
    if (!id) return
    try {
      const { data } = await api.post(`/admin/trash/${id}/restore`)
      clearSiteCache()
      await load()
      if (data?.kind === 'media-field' && data?.restored?._id) {
        setEditing((cur) => (cur && cur._id === data.restored._id ? data.restored : cur))
      } else if (data?.restored?.type === activeType) {
        setEditing(data.restored)
      }
      toast.success('Restored successfully')
    } catch (err) {
      toast.error(getErrorMessage(err))
      throw err
    }
  }, [activeType, load])

  function permanentDeleteTrashItem(item) {
    askConfirm({
      variant: 'danger',
      title: 'Permanently delete this item?',
      message: 'This action cannot be undone. Both the database record and any attached Cloudinary files will be permanently destroyed.',
      details: [
        { label: 'Category', value: item.contentType || item.kind },
        { label: 'Title', value: item.title || 'Untitled' },
        ...(item.summary ? [{ label: 'Details', value: item.summary }] : []),
      ],
      requireAck: 'I understand this permanently deletes data and attached Cloudinary files.',
      confirmLabel: 'Delete Permanently',
      busyLabel: 'Purging…',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/trash/${item._id}`, { data: { confirmed: true } })
          setTrashItems((cur) => cur.filter((x) => x._id !== item._id))
          toast.success('Permanently deleted')
        } catch (err) {
          toast.error(getErrorMessage(err))
          throw err
        }
      },
    })
  }

  function emptyTrash() {
    if (!trashItems.length) return
    askConfirm({
      variant: 'danger',
      title: 'Empty entire Recovery Trash?',
      message: `All ${trashItems.length} deleted item(s) and their unreferenced Cloudinary files will be permanently purged.`,
      details: [{ label: 'Items to purge', value: `${trashItems.length} record(s)` }],
      requireAck: `Yes, permanently delete all ${trashItems.length} item(s).`,
      confirmLabel: 'Empty Trash',
      busyLabel: 'Emptying…',
      onConfirm: async () => {
        try {
          const { data } = await api.delete('/admin/trash', { data: { confirmed: true } })
          setTrashItems([])
          toast.success(`Purged ${data.purged ?? 0} item(s) permanently`)
        } catch (err) {
          toast.error(getErrorMessage(err))
          throw err
        }
      },
    })
  }

  async function move(entry, dir) {
    if (busyRowId) return
    const list = [...typed]
    const idx = list.findIndex((x) => x._id === entry._id)
    const j = idx + dir
    if (j < 0 || j >= list.length) return
    ;[list[idx], list[j]] = [list[j], list[idx]]
    const updates = list
      .map((x, i) => [x._id, i])
      .filter(([id, i]) => items.find((it) => it._id === id)?.order !== i)
    if (!updates.length) return
    const orderMap = new Map(updates)
    const prevItems = items
    setBusyRowId(entry._id)
    setItems((cur) => cur.map((x) => (orderMap.has(x._id) ? { ...x, order: orderMap.get(x._id) } : x)))
    try {
      await Promise.all(updates.map(([id, order]) => api.put(`/admin/content/${id}`, { order })))
      clearSiteCache()
      toast.success('Order updated')
    } catch (err) {
      setItems(prevItems)
      toast.error(getErrorMessage(err))
    } finally {
      setBusyRowId('')
    }
  }

  async function applyStatusToggle(entry, nextStatus) {
    if (busyRowId === entry._id) return
    const prevItems = items
    setBusyRowId(entry._id)
    setItems((cur) => cur.map((x) => (x._id === entry._id ? { ...x, status: nextStatus } : x)))
    setEditing((cur) => (cur && cur._id === entry._id ? { ...cur, status: nextStatus } : cur))
    try {
      await api.put(`/admin/content/${entry._id}`, { status: nextStatus })
      clearSiteCache()
      toast.success(nextStatus === 'published' ? `Published “${entry.title || 'entry'}”` : `Hidden “${entry.title || 'entry'}”`)
    } catch (err) {
      setItems(prevItems)
      setEditing((cur) => (cur && cur._id === entry._id ? { ...cur, status: entry.status } : cur))
      toast.error(getErrorMessage(err))
      throw err
    } finally {
      setBusyRowId('')
    }
  }

  function toggleStatus(entry) {
    if (busyRowId === entry._id) return
    const nextStatus = entry.status === 'published' ? 'draft' : 'published'
    if (nextStatus === 'draft') {
      askConfirm({
        variant: 'warning',
        title: 'Hide entry from live portfolio?',
        message: 'Hidden entries remain saved in your CMS but are immediately removed from public view.',
        details: [
          { label: 'Section', value: active?.label || entry.type },
          { label: 'Entry', value: entry.title || 'Untitled' },
        ],
        confirmLabel: 'Hide Entry',
        onConfirm: () => applyStatusToggle(entry, 'draft'),
      })
      return
    }
    applyStatusToggle(entry, 'published')
  }

  return (
    <div className="admin grid-bg">
      {sideOpen && <div className="side-overlay" onClick={() => setSideOpen(false)} />}
      <aside className={sideOpen ? 'admin-side open' : 'admin-side'}>
        <div className="admin-brand-wrap">
          <Link to="/" className="vj-brand">
            <span>&lt;</span>
            <span className="logo-name">Mohd Zaid</span>
            <span>/&gt;</span>
          </Link>
          <span className="theme-button admin-cms-tag"><span className="theme-text">CMS</span></span>
        </div>
        <button className="icon-btn side-close" onClick={() => setSideOpen(false)} aria-label="Close menu"><X size={18} /></button>
        <nav className="admin-nav">
          <button className={view === 'overview' ? 'active' : ''} onClick={() => goView('overview')}>
            <LayoutDashboard size={17} /> <span className="nav-lbl">Overview</span>
          </button>

          <div className="admin-nav-divider" />

          {CONTENT_GROUPS.slice(0, 3).map((grp) => {
            const Icon = GROUP_ICONS[grp.id] || FileStack
            return (
              <button key={grp.id} className={view === grp.id ? 'active' : ''} onClick={() => goView(grp.id)}>
                <Icon size={17} /> <span className="nav-lbl">{grp.label}</span>
              </button>
            )
          })}

          <button className={view === 'testimonials' ? 'active' : ''} onClick={() => goView('testimonials')}>
            <Quote size={17} /> <span className="nav-lbl">Testimonials</span>
            {stats.testimonials > 0 && <span className="nav-count">{stats.testimonials}</span>}
          </button>

          {CONTENT_GROUPS.slice(3).map((grp) => {
            const Icon = GROUP_ICONS[grp.id] || FileStack
            return (
              <button key={grp.id} className={view === grp.id ? 'active' : ''} onClick={() => goView(grp.id)}>
                <Icon size={17} /> <span className="nav-lbl">{grp.label}</span>
              </button>
            )
          })}

          <div className="admin-nav-divider" />

          <button className={view === 'messages' ? 'active' : ''} onClick={() => goView('messages')}>
            <Mail size={17} /> <span className="nav-lbl">Messages</span>
            {stats.unread > 0 && <span className="nav-count alert">{stats.unread}</span>}
          </button>
          <button className={view === 'account' ? 'active' : ''} onClick={() => goView('account')}>
            <UserCog size={17} /> <span className="nav-lbl">Account</span>
          </button>
        </nav>
        <button className="side-logout" onClick={logout}><LogOut size={16} /> Logout</button>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="icon-btn side-close" style={{ position: 'static' }} onClick={() => setSideOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
            <div>
              <span className="theme-button admin-eyebrow">
                <span className="theme-text">
                  {view === 'overview'
                    ? 'Dashboard'
                    : view === 'messages'
                      ? 'Inbox'
                      : view === 'account'
                        ? 'Account'
                        : view === 'testimonials'
                          ? 'Reviews'
                          : (activeGroup?.eyebrow || 'Content')}
                </span>
              </span>
              <h1>
                {view === 'overview'
                  ? 'Welcome back'
                  : view === 'messages'
                    ? 'Contact messages'
                    : view === 'account'
                      ? 'Account settings'
                      : view === 'testimonials'
                        ? 'Manage Testimonials'
                        : (activeGroup?.title || active?.label || 'Content')}
              </h1>
            </div>
          </div>
          <div className="admin-top-actions">
            <button
              type="button"
              className={`btn ghost compact trash-trigger${stats.trash > 0 ? ' has-items' : ''}`}
              onClick={() => setTrashOpen(true)}
              title="Open Recovery Trash"
            >
              <ArchiveRestore size={15} />
              <span className="trash-btn-lbl">Recovery</span>
              {stats.trash > 0 && <span className="tab-count">{stats.trash}</span>}
            </button>
            {toggleTheme && (
              <button
                className="icon-btn"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? <Sun size={18} /> : <MoonStar size={18} />}
              </button>
            )}
            <Link className="btn ghost compact" to="/">View Site <ArrowUpRight size={14} /></Link>
          </div>
        </div>

        {view === 'overview' && (
          <Overview
            stats={stats}
            messages={messages}
            loading={loading}
            goView={goView}
            openTrash={() => setTrashOpen(true)}
          />
        )}

        {activeGroup && (
          <div className="section-tabs" role="tablist" aria-label={`${activeGroup.label} sections`}>
            {activeGroup.keys.map((key) => {
              const cfg = contentTypes.find((t) => t.key === key)
              if (!cfg) return null
              const Icon = TYPE_ICONS[key] || FileStack
              const count = items.filter((i) => i.type === key).length
              const isSelected = activeType === key
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={isSelected ? 'section-tab active' : 'section-tab'}
                  onClick={() => selectType(key)}
                >
                  <Icon size={15} />
                  <span>{cfg.label}</span>
                  {!cfg.singleton && count > 0 && <span className="tab-count">{count}</span>}
                </button>
              )
            })}
          </div>
        )}

        {(Boolean(activeGroup) || view === 'testimonials') && (
          <div className={isSingletonView ? 'workspace singleton' : 'workspace'}>
            {!isSingletonView && (
              <section className="panel glass">
                <div className="panel-head">
                  <div className="panel-title-wrap">
                    <h2>{active?.label} {active?.singleton && <span className="badge">one per site</span>}</h2>
                    <p className="section-desc"><Info size={13} /> {active?.desc}</p>
                  </div>
                  {!singletonFull && (
                    <button className="btn primary compact" onClick={newEntry}><Plus size={15} /> New</button>
                  )}
                </div>

                {typed.length > 3 && (
                  <div className="search-box list-search"><Search size={15} /><input placeholder={`Search ${active?.label}…`} value={query} onChange={(e) => setQuery(e.target.value)} /></div>
                )}

                <div className="list">
                  {visible.map((item, i) => {
                    const img = rowThumb(item)
                    const isDraft = item.status !== 'published'
                    const isTst = item.type === 'testimonial'
                    const isSocial = item.type === 'socialLink'
                    const rowInitials = isTst ? initials(item.data?.name || item.title || '?') : ''
                    const rowLocked = busyRowId === item._id
                    return (
                      <div key={item._id} className={`${editing?._id === item._id ? 'row active' : 'row'} ${isDraft ? 'row-hidden' : ''}`}>
                        <button className="row-main" onClick={() => selectEntry(item)}>
                          {img ? (
                            <img className={`row-thumb${isTst ? ' round' : ''}`} src={img} alt="" width={40} height={40} loading="lazy" decoding="async" />
                          ) : isTst ? (
                            <span className="row-thumb ph round initials">{rowInitials}</span>
                          ) : isSocial ? (
                            <span className="row-thumb ph social-ic"><SocialIcon platform={item.data?.platform || item.title} size={17} /></span>
                          ) : (
                            <span className="row-thumb ph"><FileStack size={14} /></span>
                          )}
                          <span className="row-text">
                            <span className="row-title">{item.title || '(untitled)'}</span>
                            <small>{isDraft ? 'hidden (draft)' : isSocial ? `${formatSocialTarget(item.data?.url)} · #${item.order}` : isTst && item.data?.role ? `${item.data.role} · #${item.order}` : `order ${item.order}`}</small>
                          </span>
                        </button>
                        <div className="row-tools">
                          <button
                            className={item.status === 'published' ? 'pubtog on' : 'pubtog'}
                            disabled={rowLocked}
                            title={item.status === 'published' ? 'Published — click to hide' : 'Hidden — click to publish'}
                            onClick={() => toggleStatus(item)}
                          >
                            {item.status === 'published' ? <Eye size={14} /> : <EyeOff size={14} />}
                          </button>
                          {!query && !isDraft && (
                            <span className="reorder">
                              <button disabled={rowLocked || i === 0} onClick={() => move(item, -1)} aria-label="Move up"><ChevronUp size={14} /></button>
                              <button disabled={rowLocked || i === visible.filter(x => x.status === 'published').length - 1} onClick={() => move(item, 1)} aria-label="Move down"><ChevronDown size={14} /></button>
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                  {!loading && !visible.length && (
                    <div className="empty">
                      {query ? <>No matches for “{query}”.</> : <>No entries yet in <b>{active?.label}</b>.<br />Click <b>New</b> to add the first one.</>}
                    </div>
                  )}
                  {loading && <ListRowsSkeleton count={4} />}
                </div>
              </section>
            )}

            <Editor
              item={editing}
              activeType={activeType}
              onSaved={() => {
                dirtyRef.current = false
                if (!active?.singleton) setEditing(null)
                reloadAfterMutation()
              }}
              onDeleted={() => { dirtyRef.current = false; setEditing(null); reloadAfterMutation() }}
              onNew={newEntry}
              onDirty={setDirty}
              askConfirm={askConfirm}
              onRestoreTrash={restoreFromTrash}
              onTrashChanged={loadTrash}
              onRegisterDiscard={registerDiscard}
            />
          </div>
        )}

        {view === 'messages' && (
          <MessageManager
            messages={messages}
            loading={loading}
            reload={load}
            onMessagesChange={setMessages}
            askConfirm={askConfirm}
            onRestoreTrash={restoreFromTrash}
            onTrashChanged={loadTrash}
          />
        )}

        {view === 'account' && <Account askConfirm={askConfirm} />}
      </main>

      <TrashModal
        open={trashOpen}
        items={trashItems}
        onClose={() => setTrashOpen(false)}
        onRestore={restoreFromTrash}
        onPermanentDelete={permanentDeleteTrashItem}
        onEmptyTrash={emptyTrash}
      />

      <ConfirmDialog state={confirm} onClose={() => setConfirm({ open: false })} />
    </div>
  )
}
