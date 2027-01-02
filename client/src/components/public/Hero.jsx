import { motion } from 'framer-motion'
import { ArrowUpRight, Download, Mail, Sparkles } from 'lucide-react'
import { asArray, first } from '../../utils/site'
import { sanitizeHref } from '../../utils/url'
import Img from '../../components/common/Img'
import { SocialIcon } from '../icons/SocialIcons'

export default function Hero({ site }) {
  const hero = first(site, 'hero')
  const resume = first(site, 'resume').data
  const safeResumeUrl = sanitizeHref(resume.url, { allowMailto: false })
  const socials = (site.socialLink || [])
    .map((s) => ({ ...s, safeUrl: sanitizeHref(s.data?.url) }))
    .filter((s) => s.safeUrl)
  const roleLabel = asArray(hero.data.roles)[0] || hero.data.badge || 'Full-Stack Software Engineer'

  return (
    <section id="home" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="hero-greeting">{hero.data.greeting || "Hello, I'm"}</span>
            <h1 className="hero-name">{hero.title || 'Mohd Zaid'}</h1>

            <div className="hero-badge-wrap">
              <span className="role-badge">
                <Sparkles size={13} /> {roleLabel}
              </span>
            </div>

            <p className="hero-tagline">
              {hero.data.description || (
                <>
                  Building <span className="text-underline">high-performance</span> MERN applications,
                  real-time WebRTC systems, and <span className="text-underline">sub-second</span> APIs.
                </>
              )}
            </p>

            {socials.length > 0 && (
              <div className="hero-socials">
                {socials.map((s) => (
                  <a
                    key={s._id}
                    href={s.safeUrl}
                    target={s.safeUrl.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    aria-label={s.data.platform}
                    title={s.data.platform}
                  >
                    <SocialIcon platform={s.data.platform} size={18} />
                  </a>
                ))}
              </div>
            )}

            <div className="hero-actions">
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
            className="hero-portrait-col"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {hero.data.image && (
              <div className="hero-portrait">
                <Img
                  src={hero.data.image}
                  alt={hero.title || 'Mohd Zaid'}
                  width={420}
                  height={480}
                  priority
                  className="hero-portrait-img"
                />
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
