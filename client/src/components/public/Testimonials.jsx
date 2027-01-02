import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Globe } from 'lucide-react'
import { initials, text } from '../../utils/site'
import { detectProfilePlatform, sanitizeHref } from '../../utils/url'
import { Reveal } from '../../components/common/ui'
import { FacebookIcon, GithubIcon, InstagramIcon, LinkedinIcon, NaukriIcon, ThreadsIcon, XIcon } from '../icons/SocialIcons'
import Img from '../../components/common/Img'
import { SectionHeader } from './shared'

function useVisibleCards() {
  const getCount = () => {
    if (typeof window === 'undefined') return 3
    if (window.innerWidth <= 640) return 1
    if (window.innerWidth <= 1024) return 2
    return 3
  }

  const [count, setCount] = useState(getCount)

  useEffect(() => {
    const onResize = () => setCount(getCount())
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return count
}

const PLATFORM_ICON = {
  github: <GithubIcon size={13} />,
  linkedin: <LinkedinIcon size={13} />,
  naukri: <NaukriIcon size={13} />,
  instagram: <InstagramIcon size={12} />,
  threads: <ThreadsIcon size={12} />,
  facebook: <FacebookIcon size={12} />,
  x: <XIcon size={11} />,
  website: <Globe size={12} />,
}

function detectPlatform(url) {
  const info = detectProfilePlatform(url)
  if (!info) return { key: 'website', label: 'Profile', icon: <Globe size={12} /> }
  return { ...info, icon: PLATFORM_ICON[info.key] || <Globe size={12} /> }
}

function TestimonialAvatar({ avatar, name }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [avatar])

  if (avatar && !failed) {
    return (
      <Img
        className="testimonial-avatar-img"
        src={avatar}
        alt={name}
        width={64}
        height={64}
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <span className="testimonial-avatar-fallback" aria-hidden="true">
      {initials(name)}
    </span>
  )
}

export default function Testimonials({ site }) {
  const list = useMemo(() => site.testimonial || [], [site.testimonial])
  const visibleCount = useVisibleCards()
  const [startIndex, setStartIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  if (!list.length) return null

  const total = list.length
  const safeStart = ((startIndex % total) + total) % total
  const slots = Math.min(visibleCount, total)
  const showControls = total > slots

  const visibleItems = Array.from({ length: slots }, (_, offset) => {
    const idx = (safeStart + offset) % total
    return { item: list[idx], slotKey: `${list[idx]._id || idx}-${idx}` }
  })

  const prev = () => {
    setDirection(-1)
    setStartIndex((cur) => (cur - 1 + total) % total)
  }

  const next = () => {
    setDirection(1)
    setStartIndex((cur) => (cur + 1) % total)
  }

  const goTo = (targetIdx) => {
    setDirection(targetIdx >= safeStart ? 1 : -1)
    setStartIndex(targetIdx)
  }

  return (
    <section id="testimonials" className="section">
      <div className="container">
        <Reveal>
          <SectionHeader
            badge={text(site, 'testimonialsEyebrow', 'What they Think?')}
            title={text(site, 'testimonialsTitle', 'Testimonials')}
            subtitle={text(
              site,
              'testimonialsSubtitle',
              'What do my friends and clients say about me.'
            )}
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div
            className="testimonial-carousel"
            role="region"
            aria-roledescription="carousel"
            aria-label="Testimonials"
            onKeyDown={(e) => {
              if (!showControls) return
              if (e.key === 'ArrowLeft') prev()
              if (e.key === 'ArrowRight') next()
            }}
          >
            {showControls && (
              <button
                type="button"
                className="testimonial-arrow left"
                onClick={prev}
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div className="testimonial-viewport">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`${safeStart}-${slots}`}
                  className="testimonial-grid"
                  style={{ gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))` }}
                  initial={{ opacity: 0, x: direction * 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -direction * 22 }}
                  transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {visibleItems.map(({ item, slotKey }) => {
                    const personName = item.data?.name || item.title
                    const personRole = item.data?.role || ''
                    const quote = item.data?.quote || ''
                    const avatar = item.data?.avatar
                    const profileUrl = sanitizeHref(item.data?.profileUrl, { allowRelative: false, allowMailto: false }) || null
                    const platform = profileUrl ? detectPlatform(profileUrl) : null

                    return (
                      <article className="testimonial-card" key={slotKey}>
                        <div className="testimonial-quote-wrap">
                          <div className="testimonial-quote glass">
                            <p>{quote}</p>
                          </div>
                          <span className="testimonial-pointer" aria-hidden="true" />
                        </div>

                        <div className="testimonial-author">
                          {profileUrl ? (
                            <a
                              href={profileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="testimonial-avatar-ring testimonial-avatar-link"
                              aria-label={`Visit ${personName} on ${platform.label}`}
                              title={`Verify profile on ${platform.label}`}
                            >
                              <TestimonialAvatar avatar={avatar} name={personName} />
                            </a>
                          ) : (
                            <div className="testimonial-avatar-ring">
                              <TestimonialAvatar avatar={avatar} name={personName} />
                            </div>
                          )}

                          {profileUrl ? (
                            <a
                              href={profileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="testimonial-name testimonial-name-link"
                              title={`View ${personName} on ${platform.label}`}
                            >
                              <span>{personName}</span>
                              <span className={`testimonial-platform-badge ${platform.key}`} aria-label={platform.label}>
                                {platform.icon}
                              </span>
                            </a>
                          ) : (
                            <strong className="testimonial-name">{personName}</strong>
                          )}

                          {personRole && <span className="testimonial-role">{personRole}</span>}
                        </div>
                      </article>
                    )
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            {showControls && (
              <button
                type="button"
                className="testimonial-arrow right"
                onClick={next}
                aria-label="Next testimonial"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          {showControls && (
            <div className="testimonial-dots" role="tablist" aria-label="Testimonial slides">
              {list.map((item, idx) => (
                <button
                  key={item._id || idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeStart}
                  aria-label={`Show testimonial ${idx + 1}: ${item.data?.name || item.title}`}
                  className={idx === safeStart ? 'testimonial-dot active' : 'testimonial-dot'}
                  onClick={() => goTo(idx)}
                />
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
