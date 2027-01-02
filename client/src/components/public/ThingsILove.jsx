import { Reveal, StaggerGroup, StaggerItem } from '../../components/common/ui'
import { SectionHeader } from './shared'

function FrontendEmblem() {
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="feBg" x1="8" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#12c2e9" />
          <stop offset="55%" stopColor="#415de6" />
          <stop offset="100%" stopColor="#850dd5" />
        </linearGradient>
        <linearGradient id="feCode" x1="18" y1="26" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e64157" />
          <stop offset="100%" stopColor="#415de6" />
        </linearGradient>
      </defs>
      {/* Back window frame */}
      <rect x="8" y="12" width="44" height="34" rx="8" fill="url(#feBg)" fillOpacity="0.18" stroke="url(#feBg)" strokeWidth="2" />
      <path d="M8 21h44" stroke="url(#feBg)" strokeWidth="1.6" strokeOpacity="0.55" />
      <circle cx="14.5" cy="16.5" r="1.6" fill="#e64157" />
      <circle cx="20" cy="16.5" r="1.6" fill="#f59e0b" />
      <circle cx="25.5" cy="16.5" r="1.6" fill="#12c2e9" />
      {/* UI wireframe blocks */}
      <rect x="13" y="25.5" width="16" height="6" rx="2.5" fill="#12c2e9" fillOpacity="0.35" />
      <rect x="13" y="34" width="11" height="7" rx="2.5" fill="#c471ed" fillOpacity="0.3" />
      {/* Floating code badge </> */}
      <rect x="27" y="27" width="29" height="24" rx="7" fill="url(#feCode)" />
      <rect x="27.75" y="27.75" width="27.5" height="22.5" rx="6.25" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.5" />
      <path d="M36.5 35.5L32.8 39l3.7 3.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M46.5 35.5l3.7 3.5-3.7 3.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42.8 34.2l-2.6 9.6" stroke="#12c2e9" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  )
}

function BackendEmblem() {
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="beRack" x1="8" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#415de6" />
          <stop offset="100%" stopColor="#12c2e9" />
        </linearGradient>
        <linearGradient id="beShield" x1="34" y1="26" x2="54" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#12c2e9" />
          <stop offset="100%" stopColor="#415de6" />
        </linearGradient>
      </defs>
      {/* Top server tier */}
      <rect x="8" y="13" width="38" height="14" rx="4.5" fill="url(#beRack)" fillOpacity="0.18" stroke="url(#beRack)" strokeWidth="2" />
      <circle cx="14.5" cy="20" r="2" fill="#12c2e9" />
      <path d="M21 20h17" stroke="url(#beRack)" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
      {/* Bottom server tier */}
      <rect x="8" y="32" width="38" height="14" rx="4.5" fill="url(#beRack)" fillOpacity="0.18" stroke="url(#beRack)" strokeWidth="2" />
      <circle cx="14.5" cy="39" r="2" fill="#e64157" />
      <path d="M21 39h11" stroke="url(#beRack)" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
      {/* Data link */}
      <path d="M27 27v5" stroke="#c471ed" strokeWidth="2" strokeLinecap="round" />
      {/* Verified JWT / Security Shield */}
      <path
        d="M44 26l10 4v7.8c0 6.8-4.3 12.6-10 14.7-5.7-2.1-10-7.9-10-14.7V30l10-4Z"
        fill="url(#beShield)"
        stroke="#ffffff"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path d="M39.5 39l3.1 3.1 6.2-6.4" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ProductEmblem() {
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="prOrb" x1="16" y1="12" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e64157" />
          <stop offset="50%" stopColor="#850dd5" />
          <stop offset="100%" stopColor="#12c2e9" />
        </linearGradient>
      </defs>
      {/* Architecture connections */}
      <path d="M18 44l14-14 14 14" stroke="#415de6" strokeWidth="2" strokeOpacity="0.55" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 46h20" stroke="#12c2e9" strokeWidth="2" strokeOpacity="0.55" strokeDasharray="3 3" strokeLinecap="round" />
      {/* Orbit ring */}
      <ellipse cx="32" cy="27" rx="21" ry="9" transform="rotate(-18 32 27)" stroke="#c471ed" strokeOpacity="0.45" strokeWidth="1.6" />
      {/* Bottom stack nodes */}
      <circle cx="17" cy="46" r="5" fill="#12c2e9" fillOpacity="0.22" stroke="#12c2e9" strokeWidth="2" />
      <circle cx="47" cy="46" r="5" fill="#e64157" fillOpacity="0.22" stroke="#e64157" strokeWidth="2" />
      {/* Central AI / MERN Sparkle */}
      <path
        d="M32 10l4.3 11.4L48 25.5l-11.7 4.1L32 41l-4.3-11.4L16 25.5l11.7-4.1L32 10Z"
        fill="url(#prOrb)"
        stroke="#ffffff"
        strokeOpacity="0.4"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="49.5" cy="14.5" r="2.2" fill="#12c2e9" />
      <circle cx="14" cy="17" r="1.6" fill="#e64157" />
    </svg>
  )
}

const DEFAULT_CARDS = [
  {
    title: 'Responsive Frontend Engineering',
    description:
      'Building responsive web interfaces and reusable components with React.js, Redux Toolkit, React Router, Tailwind CSS, and modern JavaScript (ES6+).',
    Emblem: FrontendEmblem,
  },
  {
    title: 'REST APIs, Auth & Payments',
    description:
      'Designing structured Node.js & Express.js backend APIs with MongoDB/Mongoose, JWT authentication, validation middleware, and Razorpay integration.',
    Emblem: BackendEmblem,
  },
  {
    title: 'Full-Stack MERN Products',
    description:
      'Developing and deploying complete MERN applications with admin dashboards, persistent state management, and Google Gemini AI integrations.',
    Emblem: ProductEmblem,
  },
]

const EMBLEM_BY_ICON = {
  Code: FrontendEmblem,
  Code2: FrontendEmblem,
  Server: BackendEmblem,
  Sparkles: ProductEmblem,
  Layers: ProductEmblem,
  Zap: ProductEmblem,
  Radio: ProductEmblem,
}

export default function ThingsILove({ site }) {
  const cmsServices = site.service || []
  const cards =
    cmsServices.length >= 3
      ? cmsServices.slice(0, 3).map((s, idx) => ({
          title: s.title,
          description: s.data.description,
          Emblem: EMBLEM_BY_ICON[s.data.icon] || DEFAULT_CARDS[idx % DEFAULT_CARDS.length].Emblem,
        }))
      : DEFAULT_CARDS

  return (
    <section id="things-i-love" className="section grid-bg">
      <div className="container">
        <Reveal>
          <SectionHeader badge="Interests" title="Things I Love" />
        </Reveal>

        <StaggerGroup className="interests-grid">
          {cards.map((c) => {
            const Emblem = c.Emblem
            return (
              <StaggerItem key={c.title} className="interest-card glass">
                <div className="interest-icon-wrap">
                  <div className="interest-icon">
                    <Emblem />
                  </div>
                </div>
                <div className="interest-body">
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                </div>
              </StaggerItem>
            )
          })}
        </StaggerGroup>
      </div>
    </section>
  )
}
