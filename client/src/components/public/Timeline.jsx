import { ExternalLink } from 'lucide-react'
import { asArray, text } from '../../utils/site'
import { sanitizeHref } from '../../utils/url'
import { Reveal } from '../../components/common/ui'
import { SectionHeader } from './shared'

export default function Timeline({ site }) {
  const exp = site.experience || []
  const edu = site.education || []
  const certs = site.certificate || []

  const rawEduTitle = text(site, 'educationColTitle') || 'Education'
  const eduTitle = certs.length > 0
    ? rawEduTitle.replace(/\s*&\s*Certifications/i, '').trim() || 'Education'
    : rawEduTitle

  if (!exp.length && !edu.length && !certs.length) return null

  return (
    <section id="experience" className="section">
      <div className="container">
        <Reveal>
          <SectionHeader
            badge={text(site, 'experienceEyebrow', 'What am I doing?')}
            title="Timelines"
          />
        </Reveal>

        <div className="timeline-grid">
          <Reveal className="timeline-card glass">
            <h3 className="timeline-card-title">{text(site, 'experienceColTitle') || 'Work Experience'}</h3>
            <div className="timeline">
              {exp.map((item) => (
                <div className="timeline-item" key={item._id}>
                  <span className="period">{item.data.period}</span>
                  <h4>{item.title}</h4>
                  <span className="org">{item.data.company}</span>
                  {item.data.description && <p>{item.data.description}</p>}
                  {asArray(item.data.points).length > 0 && (
                    <ul>{asArray(item.data.points).map((pt) => <li key={pt}>{pt}</li>)}</ul>
                  )}
                </div>
              ))}
            </div>
          </Reveal>

          {edu.length > 0 && (
            <Reveal className="timeline-card glass" delay={0.08}>
              <h3 className="timeline-card-title">{eduTitle}</h3>
              <div className="timeline">
                {edu.map((item) => (
                  <div className="timeline-item compact" key={item._id}>
                    <span className="period">{item.data.period}</span>
                    <h4>{item.title}</h4>
                    <span className="org">{item.data.institution}</span>
                    {item.data.description && <p>{item.data.description}</p>}
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>

        {certs.length > 0 && (
          <Reveal className="timeline-card glass certifications-card" delay={0.12}>
            <h3 className="timeline-card-title">Certifications</h3>
            <div className="certifications-grid">
              {certs.map((c) => {
                const safeCredUrl = sanitizeHref(c.data.credentialUrl, { allowMailto: false })
                return (
                <div className="certification-card" key={c._id}>
                  <div className="certification-header">
                    <span className="certification-title">{c.title}</span>
                    {safeCredUrl && (
                      <a
                        href={safeCredUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="certification-link"
                        aria-label={`View ${c.title} credential`}
                        title={text(site, 'viewCredentialLabel', 'View credential')}
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                  <span className="certification-meta">
                    {c.data.issuer} · {c.data.date}
                  </span>
                </div>
                )
              })}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
