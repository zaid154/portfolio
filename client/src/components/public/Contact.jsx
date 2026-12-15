import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { api, getErrorMessage } from '../../lib/api'
import { first, text } from '../../lib/site'
import { sanitizeHref } from '../../lib/url'
import { GithubIcon, InstagramIcon, LinkedinIcon, Reveal } from '../ui'
import { SectionHeader } from './shared'

export default function Contact({ site }) {
  const contact = first(site, 'contactInfo').data
  const mailHref = sanitizeHref(contact.email ? `mailto:${contact.email}` : '', { allowRelative: false, allowMailto: true })
  const socials = (site.socialLink || [])
    .map((s) => ({ ...s, safeUrl: sanitizeHref(s.data?.url, { allowMailto: false }) }))
    .filter((s) => s.safeUrl)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' })
  const [sending, setSending] = useState(false)

  const socialIcon = (p = '') => {
    const key = p.toLowerCase()
    if (key.includes('github')) return <GithubIcon size={14} />
    if (key.includes('linkedin')) return <LinkedinIcon size={14} />
    if (key.includes('instagram')) return <InstagramIcon size={14} />
    return <ArrowUpRight size={14} />
  }

  async function submit(e) {
    e.preventDefault()
    setSending(true)
    try {
      await api.post('/public/contact', form)
      toast.success(text(site, 'formSuccessMessage', "Message sent — I'll get back to you soon!"))
      setForm({ name: '', email: '', subject: '', message: '', website: '' })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="contact" className="section grid-bg">
      <div className="container">
        <Reveal>
          <SectionHeader
            badge={text(site, 'contactEyebrow', "What's next!")}
            title={text(site, 'contactTitle', 'Get In Touch')}
            subtitle={text(
              site,
              'contactSubtitle',
              'Interested in working together? Feel free to reach out for software engineering roles or collaborations.'
            )}
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="vj-contact-wrap">
            {(mailHref || contact.phone || contact.location || socials.length > 0) && (
              <div className="vj-contact-chips">
                {mailHref && (
                  <a href={mailHref} className="vj-contact-chip">
                    <Mail size={14} /> {contact.email}
                  </a>
                )}
                {contact.phone && (
                  <span className="vj-contact-chip">
                    <Phone size={14} /> {contact.phone}
                  </span>
                )}
                {contact.location && (
                  <span className="vj-contact-chip">
                    <MapPin size={14} /> {contact.location}
                  </span>
                )}
                {socials.map((s) => (
                  <a
                    key={s._id}
                    href={s.safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vj-contact-chip"
                  >
                    {socialIcon(s.data.platform)} {s.data.platform || s.title}
                  </a>
                ))}
              </div>
            )}

            <form className="vj-contact-form glass" onSubmit={submit}>
              <input
                className="hp-field"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />

              <div className="vj-form-grid">
                <input
                  required
                  className="vj-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={`${text(site, 'formNamePlaceholder', 'Name')} *`}
                />
                <input
                  required
                  type="email"
                  className="vj-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={`${text(site, 'formEmailPlaceholder', 'Email')} *`}
                />
              </div>

              <input
                required
                className="vj-input"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder={`${text(site, 'formSubjectPlaceholder', 'Subject')} *`}
              />

              <textarea
                required
                minLength={10}
                rows={4}
                className="vj-input"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder={`${text(site, 'formMessagePlaceholder', 'Your message')} *`}
              />

              <div>
                <button type="submit" className="btn vj-submit-btn" disabled={sending}>
                  {sending ? text(site, 'formSendingLabel', 'Sending...') : (
                    <>
                      {text(site, 'formSendLabel', 'Send Message')} <ArrowUpRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
