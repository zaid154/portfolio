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

export function AdminDashboardSkeleton() {
  return (
    <div className="admin grid-bg" aria-busy="true" aria-label="Loading admin dashboard">
      <aside className="admin-side">
        <div className="sk sk-md" style={{ width: 150, marginBottom: 24 }} />
        <div className="sk-stack">
          {Array.from({ length: 7 }).map((_, i) => (
            <div className="sk sk-md" key={i} style={{ height: 38 }} />
          ))}
        </div>
      </aside>
      <main className="admin-main">
        <div className="admin-top">
          <div>
            <div className="sk sk-xs" style={{ width: 90, marginBottom: 8 }} />
            <div className="sk sk-lg" style={{ width: 210 }} />
          </div>
        </div>
        <div className="admin-stats">
          <div className="sk sk-stat glass" />
          <div className="sk sk-stat glass" />
          <div className="sk sk-stat glass" />
        </div>
        <div className="panel glass" style={{ marginTop: 20 }}>
          <ListRowsSkeleton count={4} />
        </div>
      </main>
    </div>
  )
}
