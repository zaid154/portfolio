import { useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { sanitizeHref } from '../../utils/url'
import Img from '../../components/common/Img'

// Split plain description text into headings, bullet lists, and paragraphs.
function parseBody(raw = '') {
  const blocks = []
  let list = null
  const flushList = () => {
    if (list) { blocks.push({ type: 'list', items: list }); list = null }
  }

  for (const rawLine of String(raw).replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine.trim()
    if (!line) { flushList(); continue }
    const bullet = /^[•*-]\s+(.*)/.exec(line)
    if (bullet) {
      ;(list ||= []).push(bullet[1].trim())
    } else if (line.endsWith(':') && line.length <= 80) {
      flushList()
      blocks.push({ type: 'heading', text: line.slice(0, -1) })
    } else {
      flushList()
      blocks.push({ type: 'p', text: line })
    }
  }
  flushList()
  return blocks
}

export default function Modal({ item, onClose }) {
  const blocks = useMemo(() => parseBody(item?.body), [item?.body])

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
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="modal glass"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>{item.title}</h3>
              <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
            </div>

            <div className="modal-body">
              {item.img && (
                <Img className="modal-img" src={item.img} alt={item.title} width={1280} height={720} sizes="(max-width: 760px) 100vw, 680px" />
              )}
              {item.tags?.length > 0 && (
                <div className="project-tags">{item.tags.map((t) => <span key={t}>{t}</span>)}</div>
              )}
              {blocks.map((b, i) =>
                b.type === 'heading' ? <h4 key={i}>{b.text}</h4>
                : b.type === 'list' ? <ul key={i} className="modal-list">{b.items.map((t, j) => <li key={j}>{t}</li>)}</ul>
                : <p key={i}>{b.text}</p>
              )}
            </div>

            {item.actions?.length > 0 && (
              <div className="modal-footer">
                {item.actions.map((a) => {
                  const href = sanitizeHref(a.href, { allowMailto: false })
                  return href ? (
                    <a key={a.label} href={href} target="_blank" rel="noopener noreferrer" className={a.primary ? 'btn primary' : 'btn ghost'}>
                      {a.icon}{a.label}
                    </a>
                  ) : null
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
