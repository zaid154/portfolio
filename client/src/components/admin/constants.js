import {
  Mail, Search, Home, User, Code2, FolderGit2, Briefcase,
  GraduationCap, Award, PenLine, LayoutGrid, Quote, FileText, Share2, Settings, Type,
  BarChart3,
} from 'lucide-react'
import { stripMailto } from '../../utils/url'

export const MULTILINE = ['description', 'summary', 'content', 'quote', 'highlights', 'points', 'skills', 'stack', 'workSubtitle', 'contactSubtitle']
export const IMAGE_FIELDS = ['image', 'coverImage', 'avatar', 'logoImage']
export const SOCIAL_PLATFORMS = ['GitHub', 'LinkedIn', 'Instagram', 'Threads', 'WhatsApp', 'Email', 'X', 'Website']
export const IMPORTANT_SINGLETON_TYPES = new Set(['hero', 'about', 'contactInfo', 'resume', 'seo', 'siteText', 'siteSetting'])

export const STATUS_OPTIONS = [
  { value: 'published', label: 'Published (Visible)', tone: 'success', description: 'Live on your public portfolio' },
  { value: 'draft', label: 'Hidden (Draft)', tone: 'muted', description: 'Saved in CMS, hidden from visitors' },
]

export const VISIBILITY_OPTIONS = [
  { value: 'published', label: 'Visible', tone: 'success', description: 'Shown on your live portfolio' },
  { value: 'draft', label: 'Hidden', tone: 'muted', description: 'Hidden from public visitors' },
]

export const MESSAGE_STATUS_OPTIONS = [
  { value: 'new', label: 'New', tone: 'info', description: 'Unread contact enquiry' },
  { value: 'read', label: 'Read', tone: 'success', description: 'Reviewed enquiry' },
  { value: 'archived', label: 'Archived', tone: 'muted', description: 'Archived from inbox' },
]

export const MESSAGE_FILTER_OPTIONS = [
  { value: 'all', label: 'All Messages', tone: 'info' },
  { value: 'new', label: 'Unread Only', tone: 'warn' },
  { value: 'read', label: 'Read', tone: 'success' },
  { value: 'archived', label: 'Archived', tone: 'muted' },
]

export function extractFileNameFromUrl(rawUrl = '') {
  const clean = String(rawUrl || '').trim()
  if (!clean) return ''
  try {
    const u = new URL(clean)
    const seg = u.pathname.split('/').filter(Boolean).pop() || ''
    return decodeURIComponent(seg) || u.hostname
  } catch {
    return clean.split('/').pop() || clean
  }
}

export const CONTENT_GROUPS = [
  {
    id: 'profile',
    label: 'Profile & Bio',
    eyebrow: 'Profile',
    title: 'Profile & Intro',
    keys: ['hero', 'service', 'about', 'stat'],
  },
  {
    id: 'showcase',
    label: 'Projects & Skills',
    eyebrow: 'Showcase',
    title: 'Projects & Skills',
    keys: ['project', 'skill'],
  },
  {
    id: 'career',
    label: 'Career & Edu',
    eyebrow: 'Background',
    title: 'Experience, Education & Certificates',
    keys: ['experience', 'education', 'certificate'],
  },
  {
    id: 'links',
    label: 'Resume & Links',
    eyebrow: 'Connections',
    title: 'Resume, Social Links & Contact',
    keys: ['resume', 'socialLink', 'contactInfo'],
  },
  {
    id: 'settings',
    label: 'Site Settings',
    eyebrow: 'Configuration',
    title: 'Settings, Titles & SEO',
    keys: ['siteSetting', 'siteText', 'seo'],
  },
]

export function formatSocialTarget(raw = '') {
  const clean = stripMailto(raw)
  if (!clean) return 'No link set'
  return clean.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '')
}

export const TYPE_ICONS = {
  hero: Home, stat: BarChart3, about: User, skill: Code2, project: FolderGit2,
  experience: Briefcase, education: GraduationCap, certificate: Award, blog: PenLine,
  service: LayoutGrid, testimonial: Quote, contactInfo: Mail, resume: FileText,
  socialLink: Share2, seo: Search, siteText: Type, siteSetting: Settings,
}

// Where each section lives on the public site, for the "view on site" links.
export const TYPE_TO_ANCHOR = {
  hero: 'home', stat: 'about', about: 'about', skill: 'skills', project: 'work',
  experience: 'experience', education: 'experience', certificate: 'experience',
  service: 'things-i-love', testimonial: 'testimonials', contactInfo: 'contact', resume: 'home',
  socialLink: 'contact', seo: '', siteText: 'work', siteSetting: 'home',
}

export const FIELD_META = {
  badge: { label: 'Availability badge', hint: 'e.g. Available for freelance & full-time' },
  eyebrow: { label: 'Eyebrow', hint: 'Small label shown above the headline' },
  headline: { label: 'Headline', hint: 'Wrap part in *asterisks* to gradient-highlight it' },
  roles: { label: 'Rotating roles', hint: 'Comma separated — Full Stack Developer, React Engineer' },
  description: { label: 'Description' },
  primaryCta: { label: 'Primary button text', hint: 'e.g. View My Work' },
  secondaryCta: { label: 'Secondary button text', hint: 'e.g. Get in Touch (links to Contact)' },
  floatOne: { label: 'Floating badge 1', hint: 'e.g. Clean Code' },
  floatTwo: { label: 'Floating badge 2', hint: 'e.g. Fast Delivery' },
  image: { label: 'Image', hint: 'Upload a file or paste an image URL' },
  value: { label: 'Number', hint: 'e.g. 9+ or 100%' },
  label: { label: 'Label', hint: 'e.g. Projects Shipped' },
  summary: { label: 'Summary' },
  highlights: { label: 'Highlight points', hint: 'Comma separated (shown as ticks)' },
  level: { label: 'Level %', hint: 'A number 0–100 for the progress bar' },
  skills: { label: 'Skills', hint: 'Comma separated — React, Node, MongoDB' },
  stack: { label: 'Tech stack', hint: 'Comma separated — React, Node' },
  liveUrl: { label: 'Live demo link' },
  githubUrl: { label: 'GitHub link' },
  company: { label: 'Company' },
  period: { label: 'Period', hint: 'e.g. 2024 — Present' },
  points: { label: 'Bullet points', hint: 'Comma separated' },
  institution: { label: 'Institution' },
  issuer: { label: 'Issued by' },
  date: { label: 'Date' },
  credentialUrl: { label: 'Credential link' },
  excerpt: { label: 'Short excerpt' },
  content: { label: 'Full content', hint: 'Shown in the blog reader popup' },
  link: { label: 'External link', hint: 'If set, the card opens this URL instead of the reader' },
  coverImage: { label: 'Cover image', hint: 'Upload a file or paste a URL' },
  icon: { label: 'Icon name', hint: 'A Lucide icon — Layers, Server, Code2' },
  quote: { label: 'Review Message', placeholder: 'What they shared about working with you…' },
  name: { label: 'Name', placeholder: 'e.g. Mohd Nihal' },
  role: { label: 'Role / Designation', placeholder: 'e.g. MERN Developer' },
  profileUrl: { label: 'Profile Link', hint: 'GitHub, LinkedIn, Naukri, Instagram, X or Website', placeholder: 'https://linkedin.com/in/... or github.com/...' },
  avatar: { label: 'Avatar / Photo URL', hint: 'Optional (falls back to initials)', placeholder: 'Auto-filled when supported, or paste / upload photo URL' },
  email: { label: 'Email' },
  phone: { label: 'Phone' },
  location: { label: 'Location' },
  url: { label: 'Resume file / link', hint: 'Upload a PDF or paste a link' },
  platform: { label: 'Platform', hint: 'GitHub, LinkedIn, Instagram, Threads, WhatsApp, Email, X or Website' },
  title: { label: 'Title' },
  keywords: { label: 'Keywords', hint: 'Comma separated' },
  siteName: { label: 'Site / brand name' },
  logoText: { label: 'Logo initials', hint: 'Fallback if no photo — e.g. MZ' },
  logoImage: { label: 'Logo photo (header)', hint: 'Upload or paste an image URL' },
  accentColor: { label: 'Accent color', hint: 'Hex color — e.g. #7c5cff' },
  ctaText: { label: 'Nav button text', hint: 'e.g. Hire Me' },
  footerText: { label: 'Footer text' },
  // Section Titles (siteText)
  workEyebrow: { label: 'Work · eyebrow' }, workTitle: { label: 'Work · heading', hint: 'Wrap part in *asterisks* to highlight' }, workSubtitle: { label: 'Work · subtitle' },
  skillsEyebrow: { label: 'Skills · eyebrow' }, skillsTitle: { label: 'Skills · heading' },
  aboutEyebrow: { label: 'About · eyebrow' }, aboutTitle: { label: 'About · heading' },
  testimonialsEyebrow: { label: 'Testimonials · eyebrow' }, testimonialsTitle: { label: 'Testimonials · heading' }, testimonialsSubtitle: { label: 'Testimonials · subtitle' },
  contactEyebrow: { label: 'Contact · eyebrow' }, contactTitle: { label: 'Contact · heading' }, contactSubtitle: { label: 'Contact · subtitle' },
  experienceTitle: { label: 'Timeline · Experience column' }, educationTitle: { label: 'Timeline · Education column' },
  liveLabel: { label: 'Button · Live demo' }, codeLabel: { label: 'Button · Code' }, detailsLabel: { label: 'Button · Details' },
  viewCredentialLabel: { label: 'Link · View credential' },
  navWork: { label: 'Nav · Work' }, navSkills: { label: 'Nav · Skills' }, navAbout: { label: 'Nav · About' },
  navContact: { label: 'Nav · Contact' }, navAdmin: { label: 'Nav · Admin' },
  contactEmailLabel: { label: 'Contact · Email label' }, contactPhoneLabel: { label: 'Contact · Phone label' }, contactLocationLabel: { label: 'Contact · Location label' },
  formNameLabel: { label: 'Form · Name label' }, formNamePlaceholder: { label: 'Form · Name placeholder' },
  formEmailLabel: { label: 'Form · Email label' }, formEmailPlaceholder: { label: 'Form · Email placeholder' },
  formSubjectLabel: { label: 'Form · Subject label' }, formSubjectPlaceholder: { label: 'Form · Subject placeholder' },
  formMessageLabel: { label: 'Form · Message label' }, formMessagePlaceholder: { label: 'Form · Message placeholder' },
  formSendLabel: { label: 'Form · Send button' }, formSendingLabel: { label: 'Form · Sending button' },
  formSuccessMessage: { label: 'Form · Success message' },
}

export const rowThumb = (item) => item.data?.image || item.data?.coverImage || item.data?.avatar || item.data?.logoImage
