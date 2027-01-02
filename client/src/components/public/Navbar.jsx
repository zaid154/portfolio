import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, MoonStar, Sun, X } from 'lucide-react'
import { NAV, NAV_IDS, text } from '../../utils/site'
import { useScrollSpy } from '../../utils/hooks'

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
      <header id="header" className={`site-header${scrolled ? ' scrolled' : ''}`}>
        <nav id="navbar" className="navbar container">
          <a href="#home" className="brand-logo">
            <span>&lt;</span>
            <span className="brand-name">{name}</span>
            <span>/&gt;</span>
          </a>

          <ul className="nav-links">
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

          <div className="nav-actions">
            <button
              id="theme-toggle"
              className="nav-icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <MoonStar size={18} />}
            </button>

            <button
              className="nav-icon-btn mobile-menu-btn"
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
            className="mobile-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.aside
              className="mobile-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-drawer-header">
                <a href="#home" className="brand-logo" onClick={() => setOpen(false)}>
                  <span>&lt;</span>
                  <span className="brand-name">{name}</span>
                  <span>/&gt;</span>
                </a>
                <button
                  className="nav-icon-btn"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X size={22} />
                </button>
              </div>
              <ul className="mobile-drawer-links">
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
              </ul>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
