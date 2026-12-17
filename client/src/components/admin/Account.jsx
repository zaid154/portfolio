import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { UserCog, KeyRound, Save, Info, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react'
import { api, getErrorMessage } from '../../lib/api'
import { setAuthUser } from '../../lib/authSession'
import { initials } from '../../lib/site'
import { PasswordInput } from '../ui'

export default function Account() {
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [savingPw, setSavingPw] = useState(false)

  // Prefill name/email from the signed-in admin.
  useEffect(() => {
    let alive = true
    api.get('/auth/me')
      .then(({ data }) => { if (alive) setProfile({ name: data.user.name || '', email: data.user.email || '' }) })
      .catch((err) => toast.error(getErrorMessage(err)))
    return () => { alive = false }
  }, [])

  async function saveProfile(e) {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const { data } = await api.put('/auth/profile', { name: profile.name, email: profile.email })
      if (data?.user) setAuthUser(data.user)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSavingProfile(false)
    }
  }

  async function savePassword(e) {
    e.preventDefault()
    if (pw.newPassword.length < 8) { toast.error('New password must be at least 8 characters'); return }
    if (pw.newPassword !== pw.confirm) { toast.error('New passwords do not match'); return }
    setSavingPw(true)
    try {
      await api.put('/auth/password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword })
      toast.success('Password changed')
      setPw({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSavingPw(false)
    }
  }

  return (
    <div className="account">
      <form className="panel glass" onSubmit={saveProfile}>
        <div className="panel-head">
          <div className="panel-title-wrap">
            <h2><UserCog size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />Profile</h2>
            <p className="section-desc"><Info size={13} /> The name and email you sign in with.</p>
          </div>
          <button type="submit" className="btn primary compact" disabled={savingProfile}>
            <Save size={15} /> {savingProfile ? 'Saving…' : 'Save'}
          </button>
        </div>
        <div className="fields">
          <div className="account-identity">
            <span className="account-avatar">{initials(profile.name || 'MZ')}</span>
            <div className="account-id-text">
              <strong>{profile.name || 'Administrator'}</strong>
              <span>{profile.email || 'Loading account…'}</span>
            </div>
            <span className="badge new"><ShieldCheck size={12} /> Admin</span>
          </div>
          <label>
            <span className="field-label">Name</span>
            <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Your name" required minLength={2} />
          </label>
          <label>
            <span className="field-label">Email</span>
            <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="admin@example.com" required />
          </label>
        </div>
      </form>

      <form className="panel glass" onSubmit={savePassword}>
        <div className="panel-head">
          <div className="panel-title-wrap">
            <h2><KeyRound size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />Change password</h2>
            <p className="section-desc"><Info size={13} /> Enter your current password, then a new one (min 8 characters).</p>
          </div>
          <button type="submit" className="btn primary compact" disabled={savingPw}>
            <Save size={15} /> {savingPw ? 'Saving…' : 'Update password'}
          </button>
        </div>
        <div className="fields">
          <label>
            <span className="field-label">Current password</span>
            <PasswordInput
              value={pw.currentPassword}
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
              placeholder="Enter current password"
              required
              autoComplete="current-password"
            />
          </label>
          <label>
            <span className="field-label">New password</span>
            <PasswordInput
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
              placeholder="At least 8 characters"
              required
              minLength={8}
              autoComplete="new-password"
            />
            {pw.newPassword && (
              <span className={`pw-check ${pw.newPassword.length >= 8 ? 'ok' : 'warn'}`}>
                {pw.newPassword.length >= 8 ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                <span>{pw.newPassword.length >= 8 ? 'Length OK (8+ characters)' : `${8 - pw.newPassword.length} more character(s) needed`}</span>
              </span>
            )}
          </label>
          <label>
            <span className="field-label">Confirm new password</span>
            <PasswordInput
              value={pw.confirm}
              onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
              placeholder="Re-enter new password"
              required
              minLength={8}
              autoComplete="new-password"
            />
            {pw.confirm && (
              <span className={`pw-check ${pw.newPassword === pw.confirm ? 'ok' : 'err'}`}>
                {pw.newPassword === pw.confirm ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                <span>{pw.newPassword === pw.confirm ? 'Passwords match' : 'Passwords do not match'}</span>
              </span>
            )}
          </label>
        </div>
      </form>
    </div>
  )
}
