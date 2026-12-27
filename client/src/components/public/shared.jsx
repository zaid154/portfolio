export function SectionHeader({ badge, title, subtitle }) {
  return (
    <div className="section-header">
      {badge && (
        <h6>
          <span className="section-badge">
            <span className="section-badge-text">{badge}</span>
          </span>
        </h6>
      )}
      <h2 className="section-heading">{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}
