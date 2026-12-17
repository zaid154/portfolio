import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Globe } from 'lucide-react'
import { initials, text } from '../../lib/site'
import { detectProfilePlatform, sanitizeHref } from '../../lib/url'
import { Reveal } from '../ui'
import { FacebookIcon, GithubIcon, InstagramIcon, LinkedinIcon, NaukriIcon, ThreadsIcon, XIcon } from '../icons/SocialIcons'
import Img from '../Img'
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
        className="vj-tst-avatar-img"
        src={avatar}
        alt={name}
        width={64}
        height={64}
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <span className="vj-tst-avatar-fallback" aria-hidden="true">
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
            className="vj-tst-carousel"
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
                className="vj-tst-arrow left"
                onClick={prev}
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div className="vj-tst-viewport">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`${safeStart}-${slots}`}
                  className="vj-tst-grid"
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
                      <article className="vj-tst-item" key={slotKey}>
                        <div className="vj-tst-bubble-wrap">
                          <div className="vj-tst-bubble glass">
                            <p>{quote}</p>
                          </div>
                          <span className="vj-tst-pointer" aria-hidden="true" />
                        </div>

                        <div className="vj-tst-author">
                          {profileUrl ? (
                            <a
                              href={profileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="vj-tst-avatar-ring vj-tst-avatar-link"
                              aria-label={`Visit ${personName} on ${platform.label}`}
                              title={`Verify profile on ${platform.label}`}
                            >
                              <TestimonialAvatar avatar={avatar} name={personName} />
                            </a>
                          ) : (
                            <div className="vj-tst-avatar-ring">
                              <TestimonialAvatar avatar={avatar} name={personName} />
                            </div>
                          )}

                          {profileUrl ? (
                            <a
                              href={profileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="vj-tst-name vj-tst-name-link"
                              title={`View ${personName} on ${platform.label}`}
                            >
                              <span>{personName}</span>
                              <span className={`vj-tst-platform-badge ${platform.key}`} aria-label={platform.label}>
                                {platform.icon}
                              </span>
                            </a>
                          ) : (
                            <strong className="vj-tst-name">{personName}</strong>
                          )}

                          {personRole && <span className="vj-tst-role">{personRole}</span>}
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
                className="vj-tst-arrow right"
                onClick={next}
                aria-label="Next testimonial"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          {showControls && (
            <div className="vj-tst-dots" role="tablist" aria-label="Testimonial slides">
              {list.map((item, idx) => (
                <button
                  key={item._id || idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeStart}
                  aria-label={`Show testimonial ${idx + 1}: ${item.data?.name || item.title}`}
                  className={idx === safeStart ? 'vj-tst-dot active' : 'vj-tst-dot'}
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
