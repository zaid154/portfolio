import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, ChevronDown, ChevronUp, Code2, Image as ImageIcon } from 'lucide-react'
import { asArray, text } from '../../lib/site'
import { sanitizeHref } from '../../lib/url'
import { Reveal } from '../ui'
import { GithubIcon } from '../icons/SocialIcons'
import Img from '../Img'
import { SectionHeader } from './shared'

const INITIAL_LIMIT = 6

export default function Projects({ site, onOpen }) {
  const projects = useMemo(() => site.project || [], [site.project])
  const allTags = useMemo(() => {
    const set = new Set()
    projects.forEach((p) => asArray(p.data.stack).forEach((t) => set.add(t)))
    return ['All', ...Array.from(set)]
  }, [projects])

  const [filter, setFilter] = useState('All')
  const [expanded, setExpanded] = useState(false)

  const filtered = filter === 'All' ? projects : projects.filter((p) => asArray(p.data.stack).includes(filter))
  const displayed = expanded ? filtered : filtered.slice(0, INITIAL_LIMIT)
  const remainingCount = filtered.length - INITIAL_LIMIT

  return (
    <section id="work" className="section grid-bg">
      <div className="container">
        <Reveal>
          <SectionHeader
            badge={text(site, 'workEyebrow', "What I've done?")}
            title="Projects"
          />
        </Reveal>

        <Reveal className="vj-filter-bar" delay={0.05}>
          {allTags.slice(0, 10).map((tag) => (
            <button
              key={tag}
              className={filter === tag ? 'active' : ''}
              onClick={() => setFilter(tag)}
            >
              {tag}
            </button>
          ))}
        </Reveal>

        <div className="vj-projects-grid">
          <AnimatePresence mode="popLayout">
            {displayed.map((p, i) => {
              const stack = asArray(p.data.stack)
              const liveHref = sanitizeHref(p.data.liveUrl, { allowMailto: false })
              const codeHref = sanitizeHref(p.data.githubUrl, { allowMailto: false })
              const hasLive = Boolean(liveHref && liveHref !== '#')
              const hasCode = Boolean(codeHref && codeHref !== '#')
              const titleHref = hasLive ? liveHref : hasCode ? codeHref : null

              return (
                <motion.article
                  key={p._id || p.title}
                  layout="position"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3 }}
                  className="vj-project-card glass"
                >
                  <div className="vj-project-head">
                    <div className="vj-project-icon">
                      <span>#{String(p.order != null ? p.order : i + 1).padStart(2, '0')}</span>
                    </div>

                    <div className="vj-project-meta">
                      {titleHref ? (
                        <a
                          href={titleHref}
                          target="_blank"
                          rel="noreferrer"
                          className="vj-project-title"
                        >
                          {p.title}
                        </a>
                      ) : (
                        <span className="vj-project-title">{p.title}</span>
                      )}
                      {stack.length > 0 && (
                        <p className="vj-project-stacks" title={stack.join(' | ')}>
                          <span className="vj-stacks-label">Technologies Used: </span>
                          {stack.join(' | ')}
                        </p>
                      )}
                    </div>

                    <div className="vj-card-actions">
                      {hasLive && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="vj-visit-btn"
                          title="Open live site"
                        >
                          Visit <ArrowUpRight size={13} />
                        </a>
                      )}
                      {hasCode && (
                        <a
                          href={codeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={hasLive ? 'vj-code-icon-btn' : 'vj-visit-btn'}
                          aria-label={`${p.title} source code`}
                          title="Source Code"
                        >
                          {hasLive ? <GithubIcon size={14} /> : <>Code <ArrowUpRight size={13} /></>}
                        </a>
                      )}
                      {!hasLive && !hasCode && (
                        <button className="vj-visit-btn" onClick={() => onOpen(p)}>
                          Details <ArrowUpRight size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="vj-project-desc">{p.data.description}</p>

                  <div className="vj-banner-container" onClick={() => onOpen(p)}>
                    <div className="vj-banner-overlay">
                      <span className="vj-overlay-pill">
                        {hasLive ? <ArrowUpRight size={22} /> : <Code2 size={22} />}
                      </span>
                    </div>

                    {p.data.image ? (
                      <Img
                        className="vj-project-banner"
                        src={p.data.image}
                        alt={p.title}
                        width={900}
                        height={560}
                        sizes="(max-width: 700px) 94vw, 380px"
                      />
                    ) : (
                      <div className="vj-banner-placeholder">
                        <ImageIcon size={22} />
                        <strong>{p.title}</strong>
                        <span>Click for details</span>
                      </div>
                    )}
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </div>

        {filtered.length > INITIAL_LIMIT && (
          <Reveal className="projects-toggle-wrap" delay={0.1}>
            <button
              className="btn ghost"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? (
                <>Show Less <ChevronUp size={16} /></>
              ) : (
                <>View All Projects (+{remainingCount}) <ChevronDown size={16} /></>
              )}
            </button>
          </Reveal>
        )}
      </div>
    </section>
  )
}
