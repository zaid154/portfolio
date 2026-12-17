import { Component, useCallback, useEffect, useState } from 'react'
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Globe, Mail, SquareArrowUp } from 'lucide-react'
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

/* Brand icons (removed from lucide for trademark reasons) */
export function GithubIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.28 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}
export function LinkedinIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}
export function InstagramIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}
export function NaukriIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="7" r="4" />
      <path d="M6 21v-2a6 6 0 0 1 12 0v2" />
    </svg>
  )
}
export function FacebookIcon({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.9v8h2.6Z" />
    </svg>
  )
}
export function XIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24H16.2l-5.21-6.82-5.97 6.82H1.71l7.73-8.84L1.25 2.25h6.79l4.71 6.23 5.49-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  )
}
export function ThreadsIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 192 192" fill="currentColor" aria-hidden="true">
      <path d="M141.537 88.9883C140.71 88.5919 139.87 88.2104 139.019 87.8451C137.537 60.5382 122.616 44.905 97.5619 44.745C97.4484 44.7443 97.3355 44.7443 97.222 44.7443C82.2364 44.7443 69.7731 51.1409 62.102 62.7807L75.881 72.2328C81.6116 63.5383 90.6052 61.6848 97.2286 61.6848C97.3051 61.6848 97.3819 61.6848 97.4576 61.6855C105.707 61.7381 111.932 64.1366 115.961 68.814C118.893 72.2193 120.854 76.925 121.825 82.8638C114.511 81.6207 106.601 81.2385 98.145 81.7233C74.3247 83.0954 59.0111 96.9879 60.0396 116.292C60.5615 126.084 65.4397 134.508 73.775 140.011C80.8224 144.663 89.899 146.938 99.3323 146.423C111.79 145.74 121.563 140.987 128.381 132.296C133.559 125.696 136.834 117.143 138.28 106.366C144.217 109.949 148.617 114.664 151.047 120.332C155.179 129.967 155.42 145.8 142.501 158.708C131.182 170.016 117.576 174.908 97.0135 175.059C74.2042 174.89 56.9538 167.575 45.7381 153.317C35.2355 139.966 29.8077 120.682 29.6052 96C29.8077 71.3178 35.2355 52.0336 45.7381 38.6827C56.9538 24.4249 74.2039 17.11 97.0132 16.9405C119.988 17.1113 137.539 24.4614 149.184 38.788C154.894 45.8136 159.199 54.6488 162.037 64.9503L178.184 60.6422C174.744 47.9622 169.331 37.0357 161.965 27.974C147.036 9.60668 125.202 0.195145 97.0695 0H96.9569C68.8816 0.19447 47.2921 9.6418 32.7883 28.0793C19.8819 44.4864 13.2244 67.3157 13.0007 95.9325L13 96L13.0007 96.0675C13.2244 124.684 19.8819 147.514 32.7883 163.921C47.2921 182.358 68.8816 191.806 96.9569 192H97.0695C122.03 191.827 139.624 185.292 154.118 170.811C173.081 151.866 172.51 128.119 166.26 113.541C161.776 103.087 153.227 94.5962 141.537 88.9883ZM98.4405 129.507C88.0005 130.095 77.1544 125.409 76.6196 115.372C76.2232 107.93 81.9158 99.626 99.0812 98.6368C101.047 98.5234 102.976 98.468 104.871 98.468C111.106 98.468 116.939 99.0737 122.242 100.233C120.264 124.935 108.662 128.946 98.4405 129.507Z" />
    </svg>
  )
}
export function WhatsappIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
      <path d="M9.5 8.8c.2-.3.5-.3.7-.3h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .4.4.7 1 1.3 1.7 1.7.1.1.3.1.4 0l.5-.4c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.2.6-.5.8-.5.3-1.2.4-1.9.2-1.8-.4-3.7-2-4.6-3.7-.3-.6-.4-1.3-.1-2.1Z" />
    </svg>
  )
}
export function SocialIcon({ platform = '', size = 16 }) {
  const key = String(platform || '').toLowerCase()
  if (key.includes('github')) return <GithubIcon size={size} />
  if (key.includes('linkedin')) return <LinkedinIcon size={size} />
  if (key.includes('instagram')) return <InstagramIcon size={size} />
  if (key.includes('thread')) return <ThreadsIcon size={size} />
  if (key.includes('whatsapp') || key.includes('wa.me')) return <WhatsappIcon size={size} />
  if (key === 'x' || key.includes('twitter')) return <XIcon size={Math.max(12, size - 2)} />
  if (key.includes('email') || key.includes('mail')) return <Mail size={size} />
  return <Globe size={size} />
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
