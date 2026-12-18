/** Lightweight GPU-composited skeleton loaders for initial loads and route suspense. */

export function HeroSkeleton() {
  return (
    <section className="vj-hero" aria-busy="true" aria-label="Loading hero">
      <div className="container">
        <div className="vj-hero-row">
          <div className="vj-hero-content" style={{ display: 'grid', gap: 14 }}>
            <div className="sk sk-sm" style={{ width: 140 }} />
            <div className="sk sk-xl" style={{ width: '75%' }} />
            <div className="sk sk-pill" style={{ width: 220 }} />
            <div className="sk sk-md" style={{ width: '92%' }} />
            <div className="sk sk-md" style={{ width: '80%' }} />
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <div className="sk sk-btn" />
              <div className="sk sk-btn" />
            </div>
          </div>
          <div className="vj-hero-portrait-col">
            <div className="sk sk-portrait" />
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
        <div className="sk-center">
          <div className="sk sk-sm" style={{ width: 110 }} />
          <div className="sk sk-lg" style={{ width: 210 }} />
        </div>
        <div className="sk-grid3">
          <div className="sk sk-card glass" />
          <div className="sk sk-card glass" />
          <div className="sk sk-card glass" />
        </div>
      </div>
    </section>
  )
}

export function ListRowsSkeleton({ count = 4 }) {
  return (
    <div className="sk-stack" aria-busy="true" aria-label="Loading entries">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="sk-row glass" key={idx}>
          <div className="sk sk-thumb" />
          <div className="sk-row-lines">
            <div className="sk sk-sm" style={{ width: '58%' }} />
            <div className="sk sk-xs" style={{ width: '38%' }} />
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
          <div className="sk sk-brand-bar" />
          <div className="sk sk-cms-pill" />
        </div>

        <nav className="admin-nav" aria-hidden="true">
          {SIDE_MAIN_NAV.map((item, idx) =>
            item.divider ? (
              <div className="admin-nav-divider" key={`div-${idx}`} />
            ) : (
              <div className={item.active ? 'sk-nav-item active' : 'sk-nav-item'} key={`main-${idx}`}>
                <span className="sk sk-nav-ic" />
                <span className="sk sk-nav-txt" style={{ width: item.width }} />
                {item.pill && <span className="sk sk-nav-pill" />}
              </div>
            )
          )}

          <div className="admin-nav-divider" />

          {SIDE_BOTTOM_NAV.map((item, idx) => (
            <div className="sk-nav-item" key={`bot-${idx}`}>
              <span className="sk sk-nav-ic" />
              <span className="sk sk-nav-txt" style={{ width: item.width }} />
            </div>
          ))}
        </nav>

        <div className="sk-side-logout" aria-hidden="true">
          <span className="sk sk-nav-ic" />
          <span className="sk sk-nav-txt" style={{ width: 56 }} />
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <div className="sk-top-left">
            <div className="icon-btn side-close sk-icon-circle" aria-hidden="true" />
            <div>
              <div className="sk sk-eyebrow-pill" />
              <div className="sk sk-h1-bar" />
            </div>
          </div>

          <div className="admin-top-actions" aria-hidden="true">
            <div className="sk-action-pill">
              <span className="sk sk-pill-inner" style={{ width: 62 }} />
            </div>
            <div className="icon-btn sk-icon-circle">
              <span className="sk sk-circle-dot" />
            </div>
            <div className="sk-action-pill">
              <span className="sk sk-pill-inner" style={{ width: 66 }} />
            </div>
          </div>
        </div>

        <div className="overview">
          <div className="admin-stats">
            {OVERVIEW_STAT_BARS.map((bar, idx) => (
              <div className="astat glass sk-stat-card" key={idx}>
                <span className="ic">
                  <span className="sk sk-stat-ic" />
                </span>
                <div className="sk-stat-copy">
                  <div className="sk sk-stat-num" style={{ width: bar.num }} />
                  <div className="sk sk-xs" style={{ width: bar.label }} />
                </div>
              </div>
            ))}
          </div>

          <section className="panel glass">
            <div className="panel-head">
              <div className="panel-title-wrap">
                <div className="sk sk-md" style={{ width: 152 }} />
                <div className="sk sk-xs" style={{ width: 224 }} />
              </div>
              <div className="sk-action-pill">
                <span className="sk sk-pill-inner" style={{ width: 68 }} />
              </div>
            </div>

            <div className="ov-msgs">
              {OVERVIEW_MSG_BARS.map((row, idx) => (
                <div className="ov-msg sk-ov-msg" key={idx}>
                  <div className="ov-msg-text sk-ov-text">
                    <div className="sk sk-sm" style={{ width: row.subject }} />
                    <div className="sk sk-xs" style={{ width: row.sender }} />
                  </div>
                  <span className="badge sk-badge-pill">
                    <span className="sk sk-badge-inner" />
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
