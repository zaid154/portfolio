import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { api, getErrorMessage } from '../../services/apiClient'
import { first, text } from '../../utils/site'
import { sanitizeHref } from '../../utils/url'
import { Reveal } from '../../components/common/ui'
import { SocialIcon } from '../icons/SocialIcons'
import { SectionHeader } from './shared'

export default function Contact({ site }) {
  const contact = first(site, 'contactInfo').data
  const mailHref = sanitizeHref(contact.email ? `mailto:${contact.email}` : '', { allowRelative: false, allowMailto: true })
  const socials = (site.socialLink || [])
    .map((s) => ({ ...s, safeUrl: sanitizeHref(s.data?.url, { allowMailto: false }) }))
    .filter((s) => s.safeUrl)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' })
  const [sending, setSending] = useState(false)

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
          <div className="contact-wrap">
            {(mailHref || contact.phone || contact.location || socials.length > 0) && (
              <div className="contact-chips">
                {mailHref && (
                  <a href={mailHref} className="contact-chip">
                    <Mail size={14} /> {contact.email}
                  </a>
                )}
                {contact.phone && (
                  <span className="contact-chip">
                    <Phone size={14} /> {contact.phone}
                  </span>
                )}
                {contact.location && (
                  <span className="contact-chip">
                    <MapPin size={14} /> {contact.location}
                  </span>
                )}
                {socials.map((s) => (
                  <a
                    key={s._id}
                    href={s.safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-chip"
                  >
                    <SocialIcon platform={s.data.platform} size={14} /> {s.data.platform || s.title}
                  </a>
                ))}
              </div>
            )}

            <form className="contact-form glass" onSubmit={submit}>
              <input
                className="honeypot-field"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />

              <div className="contact-form-grid">
                <input
                  required
                  className="contact-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={`${text(site, 'formNamePlaceholder', 'Name')} *`}
                />
                <input
                  required
                  type="email"
                  className="contact-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={`${text(site, 'formEmailPlaceholder', 'Email')} *`}
                />
              </div>

              <input
                required
                className="contact-input"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder={`${text(site, 'formSubjectPlaceholder', 'Subject')} *`}
              />

              <textarea
                required
                minLength={10}
                rows={4}
                className="contact-input"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder={`${text(site, 'formMessagePlaceholder', 'Your message')} *`}
              />

              <div>
                <button type="submit" className="btn contact-submit-btn" disabled={sending}>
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
