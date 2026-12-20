import { useEffect, useId, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { sanitizeHref } from '../../lib/url'
import Img from '../Img'

const BULLET_RE = /^(?:[•*-]|\d+\.)\s+(.*)$/

function parseModalBody(raw = '') {
  const lines = String(raw || '')
    .replace(/\r\n/g, '\n')
    .split('\n')

  const blocks = []
  let currentSection = null
  let leadDone = false

  const flushSection = () => {
    if (currentSection) {
      blocks.push(currentSection)
      currentSection = null
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      continue
    }

    const bulletMatch = BULLET_RE.exec(line)
    if (bulletMatch) {
      if (!currentSection) {
        currentSection = { type: 'section', heading: '', items: [] }
      }
      const text = bulletMatch[1].trim()
      const colonIdx = text.indexOf(':')
      if (/^stack versions\s*:/i.test(text) && colonIdx > 0) {
        currentSection.meta = {
          label: text.slice(0, colonIdx).trim(),
          value: text.slice(colonIdx + 1).trim(),
        }
      } else {
        currentSection.items.push(text)
      }
      leadDone = true
      continue
    }

    if (line.endsWith(':') && line.length <= 80) {
      flushSection()
      currentSection = {
        type: 'section',
        heading: line.slice(0, -1).trim(),
        items: [],
      }
      leadDone = true
      continue
    }

    flushSection()
    if (!leadDone) {
      blocks.push({ type: 'lead', text: line })
      leadDone = true
    } else {
      blocks.push({ type: 'paragraph', text: line })
    }
  }

  flushSection()
  return blocks
}

// Shared reader popup for projects (and any long-form items).
export default function Modal({ item, onClose }) {
  const titleId = useId()
  const blocks = useMemo(() => parseModalBody(item?.body), [item?.body])

  useEffect(() => {
    if (!item) return undefined
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [item, onClose])

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal glass"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title-wrap">
                {item.badge && <span className="modal-index font-mono">{item.badge}</span>}
                <h3 id={titleId}>{item.title}</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              {item.img && (
                <div className="modal-img">
                  <Img
                    src={item.img}
                    alt={item.title}
                    width={1280}
                    height={720}
                    sizes="(max-width: 760px) 100vw, 720px"
                  />
                </div>
              )}

              {item.tags?.length > 0 && (
                <div className="project-tech-block">
                  <span className="project-tech-label font-mono">Technologies Used</span>
                  <div className="project-tags">
                    {item.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
              )}

              {blocks.length > 0 && (
                <div className="modal-content">
                  {blocks.map((block, idx) => {
                    if (block.type === 'lead') {
                      return (
                        <p key={`lead-${idx}`} className="modal-lead">
                          {block.text}
                        </p>
                      )
                    }
                    if (block.type === 'paragraph') {
                      return (
                        <p key={`para-${idx}`} className="modal-para">
                          {block.text}
                        </p>
                      )
                    }
                    return (
                      <section key={`sec-${idx}`} className="modal-section">
                        {block.heading && (
                          <h4 className="modal-section-title">{block.heading}</h4>
                        )}
                        {block.items.length > 0 && (
                          <ul className="modal-list">
                            {block.items.map((bullet, bIdx) => (
                              <li key={bIdx}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                        {block.meta && (
                          <div className="modal-meta-row">
                            <span className="modal-meta-label">{block.meta.label}:</span>
                            <span className="modal-meta-value">{block.meta.value}</span>
                          </div>
                        )}
                      </section>
                    )
                  })}
                </div>
              )}
            </div>

            {item.actions?.length > 0 && (
              <div className="modal-footer">
                <div className="modal-actions">
                  {item.actions.map((a) => {
                    const href = sanitizeHref(a.href, { allowMailto: false })
                    if (!href) return null
                    return (
                      <a
                        key={a.label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={a.primary ? 'btn primary' : 'btn ghost'}
                      >
                        {a.icon}
                        {a.label}
                      </a>
                    )
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
