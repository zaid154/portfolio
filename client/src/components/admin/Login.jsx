import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { AlertCircle, ArrowLeft, Loader2, MoonStar, Sun } from 'lucide-react'
import { api, getErrorMessage } from '../../lib/api'
import { setAuthUser, useAuthSession } from '../../lib/authSession'
import { useColdStartHint, wakeBackendOnce } from '../../lib/hooks'
import { PasswordInput } from '../ui'

export function Login({ theme, toggleTheme }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const session = useAuthSession()
  const isSlowWake = useColdStartHint(!session.checked || busy, 1800)
  const navigate = useNavigate()

  useEffect(() => {
    wakeBackendOnce()
  }, [])

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      const { data } = await api.post('/auth/login', form)
      setAuthUser(data?.user || { role: 'admin' })
      toast.success('Welcome back!')
      navigate('/admin/dashboard')
    } catch (err) {
      const msg = getErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  if (session.checked && session.authenticated) return <Navigate to="/admin/dashboard" replace />

  return (
    <div className="auth-page grid-bg">
      {toggleTheme && (
        <button
          type="button"
          className="icon-btn auth-theme"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <MoonStar size={18} />}
        </button>
      )}
      <motion.form className="auth-card glass" onSubmit={submit} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="auth-head">
          <Link to="/" className="vj-brand">
            <span>&lt;</span>
            <span className="logo-name">Mohd Zaid</span>
            <span>/&gt;</span>
          </Link>
          <span className="theme-button"><span className="theme-text">Admin CMS</span></span>
        </div>
        <h1>Manage your <span className="heading-highlight">portfolio</span></h1>
        <p className="sub">Sign in to edit projects, skills, timelines, and messages.</p>
        {error && (
          <div className="auth-alert" role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}
        <div className="field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            placeholder="admin@example.com"
            value={form.email}
            onChange={(e) => {
              setError('')
              setForm({ ...form, email: e.target.value })
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <PasswordInput
            id="login-password"
            required
            minLength={8}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => {
              setError('')
              setForm({ ...form, password: e.target.value })
            }}
          />
        </div>
        {isSlowWake && (
          <div className="wake-pill" role="status">
            <Loader2 size={13} className="spin" />
            <span>Waking backend server (free-tier cold start)…</span>
          </div>
        )}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
        <div className="auth-back"><Link to="/"><ArrowLeft size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> Back to portfolio</Link></div>
      </motion.form>
    </div>
  )
}

export function RequireAuth({ children }) {
  const session = useAuthSession()
  if (!session.checked) return <div className="admin-loading">Checking session…</div>
  if (!session.authenticated) return <Navigate to="/admin" replace />
  return children
}
