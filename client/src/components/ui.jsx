import { Component, useCallback, useEffect, useState } from 'react'
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, SquareArrowUp } from 'lucide-react'
import { useCountUp } from '../lib/hooks'

/* Catches render errors so one bad component doesn't blank the whole site */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error, info) {
    console.error('App error:', error, info)
  }
  render() {
    if (this.state.hasError) {
      // A `fallback` prop scopes the boundary: pass `null` around a code-split
      // section so a chunk that fails to download drops just that section
      // instead of replacing an already-painted page with the error screen.
      if ('fallback' in this.props) return this.props.fallback
      return (
        <div className="err-screen grid-bg">
          <div className="auth-card glass nf-card">
            <span className="theme-button"><span className="theme-text">Application Error</span></span>
            <h1>Something went wrong</h1>
            <p>An unexpected error occurred. Please reload the page.</p>
            <button className="btn primary" onClick={() => window.location.reload()}>Reload</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

/* Scroll-linked progress bar at the top of the page */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  return <motion.div className="scroll-progress" style={{ scaleX, width: '100%' }} />
}

/* One-time intro preloader.

   It is a cover for the moment before content exists — never a delay in its own
   right. Two rules keep it honest:
     1. It leaves the instant the app is ready (`ready` = the site payload landed).
     2. A hard cap guarantees it can never add more than PRELOADER_CAP_MS to a
        load, however slow or dead the API is.
   It is skipped entirely for `prefers-reduced-motion: reduce` and for sessions
   that have already seen it. It is also pointer-transparent, so the page below
   is interactive from the first frame even while the overlay fades. */
const PRELOADER_CAP_MS = 450
const PRELOADER_FADE_S = 0.25

function shouldShowPreloader() {
  try {
    if (sessionStorage.getItem('pl_shown')) return false
  } catch {
    /* sessionStorage can throw in blocked/private contexts — treat as "not seen" */
  }
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  } catch {
    /* no matchMedia — fall through and show */
  }
  return true
}

export function Preloader({ mark = 'MZ', ready = false }) {
  const [show, setShow] = useState(shouldShowPreloader)

  const dismiss = useCallback(() => {
    setShow(false)
    try {
      sessionStorage.setItem('pl_shown', '1')
    } catch {
      /* ignore — the overlay still goes away, it just may show again next load */
    }
  }, [])

  // Hard cap. Mount-only, so a late `ready` can never extend it.
  useEffect(() => {
    if (!show) return undefined
    const t = setTimeout(dismiss, PRELOADER_CAP_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dismiss])

  // Ready → leave on the very next frame, i.e. as soon as there is something
  // painted underneath to look at.
  useEffect(() => {
    if (!show || !ready) return undefined
    const raf = requestAnimationFrame(dismiss)
    return () => cancelAnimationFrame(raf)
  }, [show, ready, dismiss])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="preloader"
          style={{ pointerEvents: 'none' }}
          exit={{ opacity: 0, transition: { duration: PRELOADER_FADE_S } }}
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mark gradient-text"
          >
            {mark}
          </motion.div>
          <div className="bar">
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: PRELOADER_CAP_MS / 1000 }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* Scroll-reveal wrapper */
export function Reveal({ children, delay = 0, y = 16, className, as = 'div' }) {
  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </MotionTag>
  )
}

/* Staggered container + item helpers */
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.2, 0.8, 0.2, 1] } },
}

export function StaggerGroup({ children, className }) {
  return (
    <motion.div className={className} variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
      {children}
    </motion.div>
  )
}
export function StaggerItem({ children, className, ...rest }) {
  return (
    <motion.div className={className} variants={fadeUp} {...rest}>
      {children}
    </motion.div>
  )
}

/* Count-up number */
export function Counter({ to, suffix = '', label }) {
  const { ref, value } = useCountUp(to)
  return (
    <div className="stat-tile glass" ref={ref}>
      <div className="num">
        {value}
        {suffix && <span className="suffix">{suffix}</span>}
      </div>
      <div className="lbl">{label}</div>
    </div>
  )
}

/* Back-to-top button */
export function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          className="back-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          whileHover={{ y: -3 }}
        >
          <SquareArrowUp size={22} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

/** Password field with accessible show/hide toggle and subtle Caps Lock indicator. */
export function PasswordInput({ className = '', onKeyUp, onKeyDown, ...props }) {
  const [visible, setVisible] = useState(false)
  const [capsOn, setCapsOn] = useState(false)

  const checkCaps = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsOn(e.getModifierState('CapsLock'))
    }
  }

  return (
    <div className="password-field-group">
      <div className={`password-wrap ${className}`.trim()}>
        <input
          {...props}
          type={visible ? 'text' : 'password'}
          onKeyUp={(e) => {
            checkCaps(e)
            onKeyUp?.(e)
          }}
          onKeyDown={(e) => {
            checkCaps(e)
            onKeyDown?.(e)
          }}
          onBlur={() => setCapsOn(false)}
        />
        <button
          type="button"
          className="password-eye"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {capsOn && <span className="pw-caps">Caps Lock is on</span>}
    </div>
  )
}
