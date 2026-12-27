/** Lightweight GPU-composited skeleton loaders for initial loads and route suspense. */

export function HeroSkeleton() {
  return (
    <section className="hero-section" aria-busy="true" aria-label="Loading hero">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content" style={{ display: 'grid', gap: 14 }}>
            <div className="skeleton skeleton-sm" style={{ width: 140 }} />
            <div className="skeleton skeleton-xl" style={{ width: '75%' }} />
            <div className="skeleton skeleton-pill" style={{ width: 220 }} />
            <div className="skeleton skeleton-md" style={{ width: '92%' }} />
            <div className="skeleton skeleton-md" style={{ width: '80%' }} />
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <div className="skeleton skeleton-btn" />
              <div className="skeleton skeleton-btn" />
            </div>
          </div>
          <div className="hero-portrait-col">
            <div className="skeleton skeleton-portrait" />
          </div>
        </div>
      </div>
    </section>
  )
}

export function PublicSectionSkeleton() {
  return (
    <section className="section" aria-hidden="true">
      <div className="container">
        <div className="skeleton-center">
          <div className="skeleton skeleton-sm" style={{ width: 110 }} />
          <div className="skeleton skeleton-lg" style={{ width: 210 }} />
        </div>
        <div className="skeleton-grid-3">
          <div className="skeleton skeleton-card glass" />
          <div className="skeleton skeleton-card glass" />
          <div className="skeleton skeleton-card glass" />
        </div>
      </div>
    </section>
  )
}

export function ListRowsSkeleton({ count = 4 }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="Loading entries">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="skeleton-row glass" key={idx}>
          <div className="skeleton skeleton-thumb" />
          <div className="skeleton-row-lines">
            <div className="skeleton skeleton-sm" style={{ width: '58%' }} />
            <div className="skeleton skeleton-xs" style={{ width: '38%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function OverviewMsgsSkeleton({ count = 3 }) {
  return <ListRowsSkeleton count={count} />
}

const SIDE_MAIN_NAV = [
  { width: 78, active: true },
  { divider: true },
  { width: 92 },
  { width: 118 },
  { width: 96 },
  { width: 94, pill: true },
  { width: 114 },
  { width: 96 },
]

const SIDE_BOTTOM_NAV = [{ width: 82 }, { width: 72 }]

const OVERVIEW_STAT_BARS = [
  { num: 44, label: 108 },
  { num: 52, label: 102 },
  { num: 38, label: 94 },
]

const OVERVIEW_MSG_BARS = [
  { subject: '56%', sender: '40%' },
  { subject: '46%', sender: '34%' },
]

export function AdminDashboardSkeleton() {
  return (
    <div className="admin grid-bg" aria-busy="true" aria-label="Loading admin dashboard">
      <aside className="admin-side">
        <div className="admin-brand-wrap">
          <div className="skeleton skeleton-brand-bar" />
          <div className="skeleton skeleton-cms-pill" />
        </div>

        <nav className="admin-nav" aria-hidden="true">
          {SIDE_MAIN_NAV.map((item, idx) =>
            item.divider ? (
              <div className="admin-nav-divider" key={`div-${idx}`} />
            ) : (
              <div className={item.active ? 'skeleton-nav-item active' : 'skeleton-nav-item'} key={`main-${idx}`}>
                <span className="skeleton skeleton-nav-icon" />
                <span className="skeleton skeleton-nav-text" style={{ width: item.width }} />
                {item.pill && <span className="skeleton skeleton-nav-pill" />}
              </div>
            )
          )}

          <div className="admin-nav-divider" />

          {SIDE_BOTTOM_NAV.map((item, idx) => (
            <div className="skeleton-nav-item" key={`bot-${idx}`}>
              <span className="skeleton skeleton-nav-icon" />
              <span className="skeleton skeleton-nav-text" style={{ width: item.width }} />
            </div>
          ))}
        </nav>

        <div className="skeleton-side-logout" aria-hidden="true">
          <span className="skeleton skeleton-nav-icon" />
          <span className="skeleton skeleton-nav-text" style={{ width: 56 }} />
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <div className="skeleton-top-left">
            <div className="icon-btn sidebar-close-btn skeleton-icon-circle" aria-hidden="true" />
            <div>
              <div className="skeleton skeleton-eyebrow-pill" />
              <div className="skeleton skeleton-heading-bar" />
            </div>
          </div>

          <div className="admin-top-actions" aria-hidden="true">
            <div className="skeleton-action-pill">
              <span className="skeleton skeleton-pill-inner" style={{ width: 62 }} />
            </div>
            <div className="icon-btn skeleton-icon-circle">
              <span className="skeleton skeleton-circle-dot" />
            </div>
            <div className="skeleton-action-pill">
              <span className="skeleton skeleton-pill-inner" style={{ width: 66 }} />
            </div>
          </div>
        </div>

        <div className="overview">
          <div className="admin-stats">
            {OVERVIEW_STAT_BARS.map((bar, idx) => (
              <div className="admin-stat-card glass skeleton-stat-card" key={idx}>
                <span className="admin-stat-icon">
                  <span className="skeleton skeleton-stat-icon" />
                </span>
                <div className="skeleton-stat-copy">
                  <div className="skeleton skeleton-stat-num" style={{ width: bar.num }} />
                  <div className="skeleton skeleton-xs" style={{ width: bar.label }} />
                </div>
              </div>
            ))}
          </div>

          <section className="panel glass">
            <div className="panel-header">
              <div className="panel-title-wrap">
                <div className="skeleton skeleton-md" style={{ width: 152 }} />
                <div className="skeleton skeleton-xs" style={{ width: 224 }} />
              </div>
              <div className="skeleton-action-pill">
                <span className="skeleton skeleton-pill-inner" style={{ width: 68 }} />
              </div>
            </div>

            <div className="overview-messages">
              {OVERVIEW_MSG_BARS.map((row, idx) => (
                <div className="overview-message skeleton-overview-msg" key={idx}>
                  <div className="overview-message-text skeleton-overview-text">
                    <div className="skeleton skeleton-sm" style={{ width: row.subject }} />
                    <div className="skeleton skeleton-xs" style={{ width: row.sender }} />
                  </div>
                  <span className="badge skeleton-badge-pill">
                    <span className="skeleton skeleton-badge-inner" />
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
