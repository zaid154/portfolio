import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LogIn, Menu, MoonStar, Sun, X } from 'lucide-react'
import { text } from '../../lib/site'
import { useScrollSpy } from '../../lib/hooks'
import { NAV, NAV_IDS } from './shared'

export default function Navbar({ site, settings, theme, toggleTheme }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const active = useScrollSpy(NAV_IDS, 140)
  const name = settings.siteName || 'Mohd Zaid'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header id="header" className={`vj-header${scrolled ? ' fixed-top' : ''}`}>
        <nav id="navbar" className="vj-navbar container">
          <a href="#home" className="vj-brand">
            <span>&lt;</span>
            <span className="logo-name">{name}</span>
            <span>/&gt;</span>
          </a>

          <ul className="vj-nav-links">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className={active === n.id ? 'nav-link active' : 'nav-link'}
                >
                  {n.id === 'home' ? 'Home' : text(site, n.key, n.label)}
                </a>
              </li>
            ))}
          </ul>

          <div className="vj-nav-actions">
            <button
              id="switchTheme"
              className="vj-theme-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <MoonStar size={18} />}
            </button>

            <Link
              to="/admin"
              className="vj-login-btn"
              aria-label="Admin login"
              title="Admin login"
            >
              <LogIn size={14} />
              <span>Login</span>
            </Link>

            <button
              className="vj-theme-btn vj-burger"
              onClick={() => setOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="vj-offcanvas-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.aside
              className="vj-offcanvas"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="vj-offcanvas-header">
                <a href="#home" className="vj-brand" onClick={() => setOpen(false)}>
                  <span>&lt;</span>
                  <span className="logo-name">{name}</span>
                  <span>/&gt;</span>
                </a>
                <button
                  className="vj-theme-btn"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X size={22} />
                </button>
              </div>
              <ul className="vj-offcanvas-links">
                {NAV.map((n) => (
                  <li key={n.id}>
                    <a
                      href={`#${n.id}`}
                      className={active === n.id ? 'nav-link active' : 'nav-link'}
                      onClick={() => setOpen(false)}
                    >
                      {n.id === 'home' ? 'Home' : text(site, n.key, n.label)}
                    </a>
                  </li>
                ))}
                <li>
                  <Link to="/admin" className="nav-link" onClick={() => setOpen(false)}>
                    {(() => {
                      const label = text(site, 'navAdmin', 'Admin Login')
                      return label === 'Admin' ? 'Admin Login' : label
                    })()}
                  </Link>
                </li>
              </ul>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
