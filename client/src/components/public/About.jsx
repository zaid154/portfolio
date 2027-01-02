import { asArray, first, text } from '../../utils/site'
import Img from '../../components/common/Img'
import { Reveal, StaggerGroup, StaggerItem } from '../../components/common/ui'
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
          <div className="about-grid">
            {hero.image && (
              <Reveal className="about-portrait-col">
                <div className="about-portrait">
                  <Img
                    src={hero.image}
                    alt="Mohd Zaid"
                    width={400}
                    height={460}
                    className="about-portrait-img"
                  />
                </div>
              </Reveal>
            )}

            <Reveal className="about-bio-col" delay={0.1}>
              <p className="about-bio">{about.summary}</p>
              {highlights.length > 0 && (
                <div className="about-highlights">
                  {highlights.map((h) => (
                    <span key={h} className="highlight-pill">{h}</span>
                  ))}
                </div>
              )}
            </Reveal>
          </div>
        )}

        {stats.length > 0 && (
          <StaggerGroup className="stats-grid">
            {stats.map((s) => (
              <StaggerItem key={s._id || s.title} className="stat-card glass">
                <strong className="stat-value gradient-text">
                  {s.data?.value || s.title}
                </strong>
                {s.data?.label && (
                  <span className="stat-label">{s.data.label}</span>
                )}
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </section>
  )
}
