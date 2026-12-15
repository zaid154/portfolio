import { motion } from 'framer-motion'
import { ArrowUpRight, Download, Mail, Sparkles } from 'lucide-react'
import { asArray, first } from '../../lib/site'
import { sanitizeHref } from '../../lib/url'
import Img from '../Img'
import { GithubIcon, InstagramIcon, LinkedinIcon } from '../ui'

export default function Hero({ site }) {
  const hero = first(site, 'hero')
  const resume = first(site, 'resume').data
  const safeResumeUrl = sanitizeHref(resume.url, { allowMailto: false })
  const socials = (site.socialLink || [])
    .map((s) => ({ ...s, safeUrl: sanitizeHref(s.data?.url) }))
    .filter((s) => s.safeUrl)
  const roleLabel = asArray(hero.data.roles)[0] || hero.data.badge || 'Full-Stack Software Engineer'

  const socialIcon = (p = '') => {
    const key = p.toLowerCase()
    if (key.includes('github')) return <GithubIcon size={18} />
    if (key.includes('linkedin')) return <LinkedinIcon size={18} />
    if (key.includes('instagram')) return <InstagramIcon size={18} />
    return <Mail size={18} />
  }

  return (
    <section id="home" className="vj-hero">
      <div className="container">
        <div className="vj-hero-row">
          <motion.div
            className="vj-hero-content"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="vj-greeting">{hero.data.greeting || "Hello, I'm"}</span>
            <h1 className="vj-hero-name">{hero.title || 'Mohd Zaid'}</h1>

            <div className="vj-badge-wrap">
              <span className="btn-showcase">
                <Sparkles size={13} /> {roleLabel}
              </span>
            </div>

            <p className="vj-tagline">
              {hero.data.description || (
                <>
                  Building <span className="vj-underline">high-performance</span> MERN applications,
                  real-time WebRTC systems, and <span className="vj-underline">sub-second</span> APIs.
                </>
              )}
            </p>

            {socials.length > 0 && (
              <div className="vj-social-icons">
                {socials.map((s) => (
                  <a
                    key={s._id}
                    href={s.safeUrl}
                    target={s.safeUrl.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    aria-label={s.data.platform}
                    title={s.data.platform}
                  >
                    {socialIcon(s.data.platform)}
                  </a>
                ))}
              </div>
            )}

            <div className="vj-cta-row">
              <a href="#contact" className="btn primary">
                <Mail size={15} /> {hero.data.secondaryCta || 'Contact Me'}
              </a>
              <a href="#work" className="btn secondary">
                {hero.data.primaryCta || 'View Portfolio'} <ArrowUpRight size={15} />
              </a>
              {safeResumeUrl && (
                <a href={safeResumeUrl} target="_blank" rel="noopener noreferrer" className="btn ghost">
                  <Download size={14} /> {resume.label || 'Resume'}
                </a>
              )}
            </div>
          </motion.div>

          <motion.div
            className="vj-hero-portrait-col"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {hero.data.image && (
              <div className="vj-hero-portrait">
                <Img
                  src={hero.data.image}
                  alt={hero.title || 'Mohd Zaid'}
                  width={420}
                  height={480}
                  priority
                  className="vj-hero-pic"
                />
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
