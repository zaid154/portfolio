// Render a heading, optionally highlighting asterisk-wrapped words.
export function Heading({ children }) {
  const str = String(children || '')
  const stars = (str.match(/\*/g) || []).length
  if (stars >= 2 && stars % 2 === 0) {
    return (
      <>
        {str.split('*').map((p, i) =>
          i % 2 ? (
            <span key={i} className="heading-highlight">
              {p}
            </span>
          ) : (
            <span key={i}>{p}</span>
          )
        )}
      </>
    )
  }
  return <>{str}</>
}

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
