import { Layers, MonitorSmartphone, Server, LayoutDashboard, Code2, Sparkles, Rocket, Zap, Radio } from 'lucide-react'

// Nav section anchors match the exact section order on the public page.
export const NAV = [
  { id: 'home', key: 'navHome', label: 'Home' },
  { id: 'about', key: 'navAbout', label: 'About' },
  { id: 'skills', key: 'navSkills', label: 'Skills' },
  { id: 'experience', key: 'navExperience', label: 'Experience' },
  { id: 'work', key: 'navWork', label: 'Projects' },
  { id: 'contact', key: 'navContact', label: 'Contact' },
]

export const NAV_IDS = NAV.map((n) => n.id)

export const SERVICE_ICONS = { Layers, MonitorSmartphone, Server, LayoutDashboard, Code2, Code: Code2, Sparkles, Rocket, Zap, Radio }

export const initials = (name = '') => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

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
