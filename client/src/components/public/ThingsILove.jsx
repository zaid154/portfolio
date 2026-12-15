import { Code2, Layers, Radio, Server, Sparkles, Zap } from 'lucide-react'
import { Reveal, StaggerGroup, StaggerItem } from '../ui'
import { SectionHeader } from './shared'

const DEFAULT_CARDS = [
  {
    title: 'Performance & Scaling',
    description:
      'Decreased database load by 60% and API latency by 45% using Redis caching, indexed MongoDB schemas, and modular REST services.',
    icon: Zap,
  },
  {
    title: 'Full-Stack Developing',
    description:
      'Architecting end-to-end web products with React 19, Node.js, Express, and MongoDB — from clean API design and JWT/RBAC to responsive UIs.',
    icon: Code2,
  },
  {
    title: 'Real-Time & AI Systems',
    description:
      'Engineering WebRTC audio/video calling, Socket.io live events, adaptive HLS streaming, and Google Gemini AI integrations.',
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
