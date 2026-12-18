import { asArray, first, text } from '../../lib/site'
import Img from '../Img'
import { Reveal, StaggerGroup, StaggerItem } from '../ui'
import { SectionHeader } from './shared'

export default function About({ site }) {
  const about = first(site, 'about').data
  const hero = first(site, 'hero').data
  const highlights = asArray(about.highlights)
  const stats = site.stat || []

  if (!about.summary && !stats.length) return null

  return (
    <section id="about" className="section grid-bg">
      <div className="container">
        <Reveal>
          <SectionHeader
            badge={text(site, 'aboutEyebrow', 'But who am I?')}
            title="About Me"
            subtitle="My engineering journey in a nutshell ;)"
          />
        </Reveal>

        {about.summary && (
          <div className="vj-about-row">
            {hero.image && (
              <Reveal className="vj-about-portrait-col">
                <div className="about-portrait">
                  <Img
                    src={hero.image}
                    alt="Mohd Zaid"
                    width={400}
                    height={460}
                    className="pic"
                  />
                </div>
              </Reveal>
            )}

            <Reveal className="vj-about-bio-col" delay={0.1}>
              <p className="vj-bio">{about.summary}</p>
              {highlights.length > 0 && (
                <div className="vj-about-highlights">
                  {highlights.map((h) => (
                    <span key={h} className="vj-highlight-pill">{h}</span>
                  ))}
                </div>
              )}
            </Reveal>
          </div>
        )}

        {stats.length > 0 && (
          <StaggerGroup className="vj-stats-grid">
            {stats.map((s) => (
              <StaggerItem key={s._id || s.title} className="vj-stat-card glass">
                <strong className="vj-stat-val gradient-text">
                  {s.data?.value || s.title}
                </strong>
                {s.data?.label && (
                  <span className="vj-stat-lbl">{s.data.label}</span>
                )}
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </section>
  )
}
