export function SectionHeader({ badge, title, subtitle }) {
  return (
    <div className="section-head">
      {badge && (
        <h6>
          <span className="theme-button">
            <span className="theme-text">{badge}</span>
          </span>
        </h6>
      )}
      <h2 className="section-heading">{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}
