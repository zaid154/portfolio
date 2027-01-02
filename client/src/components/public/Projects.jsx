import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, ChevronDown, ChevronUp, Code2, Image as ImageIcon } from 'lucide-react'
import { asArray, text } from '../../utils/site'
import { sanitizeHref } from '../../utils/url'
import { Reveal } from '../../components/common/ui'
import { GithubIcon } from '../icons/SocialIcons'
import Img from '../../components/common/Img'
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

        <Reveal className="project-filters" delay={0.05}>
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

        <div className="projects-grid">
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
                  className="project-card glass"
                >
                  <div className="project-header">
                    <div className="project-number">
                      <span>#{String(p.order != null ? p.order : i + 1).padStart(2, '0')}</span>
                    </div>

                    <div className="project-info">
                      {titleHref ? (
                        <a
                          href={titleHref}
                          target="_blank"
                          rel="noreferrer"
                          className="project-title"
                        >
                          {p.title}
                        </a>
                      ) : (
                        <span className="project-title">{p.title}</span>
                      )}
                      {stack.length > 0 && (
                        <p className="project-tech" title={stack.join(' | ')}>
                          <span className="project-tech-label">Technologies Used: </span>
                          {stack.join(' | ')}
                        </p>
                      )}
                    </div>

                    <div className="project-actions">
                      {hasLive && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-link-btn"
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
                          className={hasLive ? 'project-code-btn' : 'project-link-btn'}
                          aria-label={`${p.title} source code`}
                          title="Source Code"
                        >
                          {hasLive ? <GithubIcon size={14} /> : <>Code <ArrowUpRight size={13} /></>}
                        </a>
                      )}
                      {!hasLive && !hasCode && (
                        <button className="project-link-btn" onClick={() => onOpen(p)}>
                          Details <ArrowUpRight size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="project-description">{p.data.description}</p>

                  <div className="project-preview" onClick={() => onOpen(p)}>
                    <div className="project-preview-overlay">
                      <span className="project-preview-badge">
                        {hasLive ? <ArrowUpRight size={22} /> : <Code2 size={22} />}
                      </span>
                    </div>

                    {p.data.image ? (
                      <Img
                        className="project-preview-img"
                        src={p.data.image}
                        alt={p.title}
                        width={900}
                        height={560}
                        sizes="(max-width: 700px) 94vw, 380px"
                      />
                    ) : (
                      <div className="project-preview-placeholder">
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
