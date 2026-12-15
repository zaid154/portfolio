import { Code2, Layers, Radio, Server, Sparkles, Zap } from 'lucide-react'
import { Reveal, StaggerGroup, StaggerItem } from '../ui'
import { SectionHeader } from './shared'

const DEFAULT_CARDS = [
  {
    title: 'Responsive Frontend Engineering',
    description:
      'Building responsive web interfaces and reusable components with React.js, Redux Toolkit, React Router, Tailwind CSS, and modern JavaScript (ES6+).',
    icon: Code2,
  },
  {
    title: 'REST APIs, Auth & Payments',
    description:
      'Designing structured Node.js & Express.js backend APIs with MongoDB/Mongoose, JWT authentication, validation middleware, and Razorpay integration.',
    icon: Server,
  },
  {
    title: 'Full-Stack MERN Products',
    description:
      'Developing and deploying complete MERN applications with admin dashboards, persistent state management, and Google Gemini AI integrations.',
    icon: Sparkles,
  },
]

const ICON_BY_NAME = { Code2, Code: Code2, Server, Layers, Sparkles, Zap, Radio }

export default function ThingsILove({ site }) {
  const cmsServices = site.service || []
  const cards =
    cmsServices.length >= 3
      ? cmsServices.slice(0, 3).map((s) => ({
          title: s.title,
          description: s.data.description,
          icon: ICON_BY_NAME[s.data.icon] || Layers,
        }))
      : DEFAULT_CARDS

  return (
    <section id="things-i-love" className="section grid-bg">
      <div className="container">
        <Reveal>
          <SectionHeader badge="Interests" title="Things I Love" />
        </Reveal>

        <StaggerGroup className="vj-love-grid">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <StaggerItem key={c.title} className="vj-love-card glass">
                <div className="vj-circle-wrap">
                  <div className="vj-circle">
                    <Icon size={34} />
                  </div>
                </div>
                <div className="vj-love-body">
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
