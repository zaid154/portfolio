/* eslint-disable react-refresh/only-export-components */
import {
  Box,
  Cloud,
  Code2,
  Database,
  Flame,
  Layers,
  Package,
  Radio,
  Send,
  Server,
  ShieldCheck,
  Wrench,
} from 'lucide-react'

const DEFAULT_ICON_SIZE = 44

// Map CMS skill names to local static SVGs (public/assets/images/...).
export const SKILL_SVG = {
  html: { src: '/assets/images/skills/HTML.svg', label: 'HTML5' },
  css: { src: '/assets/images/skills/CSS.svg', label: 'CSS3' },
  javascript: { src: '/assets/images/skills/JS.svg', label: 'JavaScript' },
  nodejs: { src: '/assets/images/skills/NodeJS.svg', label: 'Node.js' },
  express: { src: '/assets/images/skills/ExpressJS.svg', label: 'Express.js', invertDark: true },
  mongodb: { src: '/assets/images/skills/MongoDB.svg', label: 'MongoDB' },
  bootstrap: { src: '/assets/images/skills/Bootstrap.svg', label: 'Bootstrap' },
  python: { src: '/assets/images/skills/Python.svg', label: 'Python' },
  c: { src: '/assets/images/skills/C.svg', label: 'C' },
  git: { src: '/assets/images/tools/git.svg', label: 'Git' },
  github: { src: '/assets/images/tools/github.svg', label: 'GitHub' },
  vscode: { src: '/assets/images/tools/vscode.svg', label: 'VSCode' },
  figma: { src: '/assets/images/tools/Figma.svg', label: 'Figma' },
  canva: { src: '/assets/images/tools/canva.svg', label: 'Canva' },
  chatgpt: { src: '/assets/images/tools/ChatGPT.svg', label: 'OpenAI API' },
  openai: { src: '/assets/images/tools/ChatGPT.svg', label: 'OpenAI API' },
  gemini: { src: '/assets/images/tools/Gemini.svg', label: 'Gemini AI' },
  npm: { src: '/assets/images/tools/npm.svg', label: 'NPM' },
}

export const TOOL_KEYWORDS = [
  'git',
  'github',
  'vercel',
  'render',
  'gemini',
  'openai',
  'chatgpt',
  'claude',
  'codex',
  'antigravity',
  'anti-gravity',
  'cloudinary',
  'razorpay',
  'resend',
  'nodemailer',
  'figma',
  'canva',
  'vscode',
  'vs code',
  'postman',
  'parcel',
  'vite',
]

export function isToolItem(name = '') {
  const lower = String(name).toLowerCase()
  return TOOL_KEYWORDS.some((kw) => lower.includes(kw))
}

// Inline brand SVGs (uniform size prop & safe non-clipping viewBoxes).
export function ReactSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="-12 -11 24 22" width={size} height={size} aria-hidden="true">
      <circle cx="0" cy="0" r="2.05" fill="#61dafb" />
      <g stroke="#61dafb" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  )
}

export function TailwindSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="-1 -1 56 35" width={size} height={size} aria-hidden="true">
      <path
        fill="#38bdf8"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M27 0c-7.2 0-11.7 3.6-13.5 10.8 2.7-3.6 5.85-4.95 9.45-4.05 2.054.513 3.522 2.004 5.147 3.653C30.744 13.09 33.808 16.2 40.5 16.2c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C36.756 3.11 33.692 0 27 0zM13.5 16.2C6.3 16.2 1.8 19.8 0 27c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C17.244 29.29 20.308 32.4 27 32.4c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C23.256 19.31 20.192 16.2 13.5 16.2z"
      />
    </svg>
  )
}

export function ReduxSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <path
        fill="#764abc"
        d="M65.6 65.4c2.9-.3 5.1-2.8 5-5.8-.1-3-2.6-5.4-5.6-5.4h-.2c-3.1.1-5.5 2.7-5.4 5.8.1 1.5.7 2.8 1.6 3.7-3.4 6.7-8.6 11.6-16.4 15.7-5.3 2.8-10.8 3.8-16.3 3.1-4.5-.6-8-2.6-10.2-5.9-3.2-4.9-3.5-10.2-.8-15.5 1.9-3.8 4.9-6.6 6.8-8-.4-1.3-1-3.5-1.3-5.1-14.5 10.5-13 24.7-8.6 31.4 3.3 5 10 8.1 17.4 8.1 2 0 4-.2 6-.7 12.8-2.5 22.5-10.1 28-21.4z"
      />
      <path
        fill="#764abc"
        d="M83.2 53c-7.6-8.9-18.8-13.8-31.6-13.8h-1.6c-.9-1.8-2.8-3-4.9-3h-.2c-3.1.1-5.5 2.7-5.4 5.8.1 3 2.6 5.4 5.6 5.4h.2c2.2-.1 4.1-1.5 4.9-3.4h1.8c7.6 0 14.8 2.2 21.3 6.5 5 3.3 8.6 7.6 10.6 12.8 1.7 4.2 1.6 8.3-.2 11.8-2.8 5.3-7.5 8.2-13.7 8.2-4 0-7.8-1.2-9.8-2.1-1.1 1-3.1 2.6-4.5 3.6 4.3 2 8.7 3.1 12.9 3.1 9.6 0 16.7-5.3 19.4-10.6 2.9-5.8 2.7-15.8-4.8-24.3z"
      />
      <path
        fill="#764abc"
        d="M32.4 67.1c.1 3 2.6 5.4 5.6 5.4h.2c3.1-.1 5.5-2.7 5.4-5.8-.1-3-2.6-5.4-5.6-5.4h-.2c-.2 0-.5 0-.7.1-4.1-6.8-5.8-14.2-5.2-22.2.4-6 2.4-11.2 5.9-15.5 2.9-3.7 8.5-5.5 12.3-5.6 10.6-.2 15.1 13 15.4 18.3 1.3.3 3.5 1 5 1.5-1.2-16.2-11.2-24.6-20.8-24.6-9 0-17.3 6.5-20.6 16.1-4.6 12.8-1.6 25.1 4 34.8-.5.7-.8 1.8-.7 2.9z"
      />
    </svg>
  )
}

export function ViteSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 256 257" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="viteA" x1="-.828%" x2="57.636%" y1="7.652%" y2="78.411%">
          <stop offset="0%" stopColor="#41D1FF" />
          <stop offset="100%" stopColor="#BD34FE" />
        </linearGradient>
        <linearGradient id="viteB" x1="43.376%" x2="50.316%" y1="2.242%" y2="89.03%">
          <stop offset="0%" stopColor="#FFEA83" />
          <stop offset="8.333%" stopColor="#FFDD35" />
          <stop offset="100%" stopColor="#FFA800" />
        </linearGradient>
      </defs>
      <path fill="url(#viteA)" d="M255.153 37.938L134.897 252.976c-2.483 4.44-8.862 4.466-11.382.048L.875 37.958c-2.746-4.814 1.371-10.646 6.827-9.67l120.385 21.517a6.537 6.537 0 0 0 2.322-.004l117.867-21.483c5.438-.991 9.574 4.796 6.877 9.62Z" />
      <path fill="url(#viteB)" d="M185.432.063L96.44 17.501a3.268 3.268 0 0 0-2.634 3.014l-5.474 92.456a3.268 3.268 0 0 0 3.997 3.378l24.777-5.718c2.318-.535 4.413 1.507 3.936 3.838l-7.361 36.047c-.495 2.426 1.782 4.5 4.151 3.78l15.304-4.649c2.372-.72 4.652 1.36 4.15 3.788l-11.698 56.621c-.732 3.542 3.979 5.473 5.943 2.437l1.313-2.028l72.516-144.72c1.215-2.423-.88-5.186-3.54-4.672l-25.505 4.922c-2.396.462-4.435-1.77-3.759-4.114l16.646-57.705c.677-2.35-1.37-4.583-3.769-4.113Z" />
    </svg>
  )
}

export function VercelSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 76 66" width={size} height={size} aria-hidden="true">
      <path d="M38 2L74 64H2L38 2Z" fill="currentColor" />
    </svg>
  )
}

export function RedisSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <path fill="#D82C20" d="M29.8 21.1l-12.5 5.1c-.8.3-1.8.3-2.6 0L2.2 21.1c-.4-.2-.4-.7 0-.9l12.5-5.1c.8-.3 1.8-.3 2.6 0l12.5 5.1c.4.2.4.7 0 .9z" />
      <path fill="#EF4444" d="M29.8 16.4l-12.5 5.1c-.8.3-1.8.3-2.6 0L2.2 16.4c-.4-.2-.4-.7 0-.9l12.5-5.1c.8-.3 1.8-.3 2.6 0l12.5 5.1c.4.2.4.7 0 .9z" />
      <path fill="#F87171" d="M29.8 11.7l-12.5 5.1c-.8.3-1.8.3-2.6 0L2.2 11.7c-.4-.2-.4-.7 0-.9l12.5-5.1c.8-.3 1.8-.3 2.6 0l12.5 5.1c.4.2.4.7 0 .9z" />
    </svg>
  )
}

export function ClaudeSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <g transform="translate(24 24)" stroke="#D97757" strokeWidth="3.4" strokeLinecap="round">
        <line x1="0" y1="-16" x2="0" y2="-5" />
        <line x1="0" y1="5" x2="0" y2="16" />
        <line x1="-16" y1="0" x2="-5" y2="0" />
        <line x1="5" y1="0" x2="16" y2="0" />
        <line x1="-11.3" y1="-11.3" x2="-3.6" y2="-3.6" />
        <line x1="3.6" y1="3.6" x2="11.3" y2="11.3" />
        <line x1="11.3" y1="-11.3" x2="3.6" y2="-3.6" />
        <line x1="-3.6" y1="3.6" x2="-11.3" y2="11.3" />
      </g>
      <circle cx="24" cy="24" r="3" fill="#D97757" />
    </svg>
  )
}

export function CodexSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="codexGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#10a37f" />
          <stop offset="100%" stopColor="#12c2e9" />
        </linearGradient>
      </defs>
      <rect x="4" y="6" width="40" height="36" rx="10" fill="url(#codexGrad)" opacity="0.16" stroke="url(#codexGrad)" strokeWidth="2.4" />
      <path d="M14 19l6 5-6 5" fill="none" stroke="url(#codexGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="23" y1="29" x2="34" y2="29" stroke="url(#codexGrad)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function AntiGravitySvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="agGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#415de6" />
          <stop offset="55%" stopColor="#c471ed" />
          <stop offset="100%" stopColor="#12c2e9" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="28" rx="18" ry="7" transform="rotate(-16 24 28)" fill="none" stroke="url(#agGrad)" strokeWidth="2.4" opacity="0.8" />
      <path d="M24 8L14 35h5.2l2.1-6h5.4l2.1 6H34L24 8zm-1.4 16.5L24 19.8l1.4 4.7h-2.8z" fill="url(#agGrad)" />
    </svg>
  )
}

export function DotNetSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <rect x="4" y="6" width="40" height="36" rx="10" fill="#512BD4" />
      <text x="24" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="800" fontFamily="ui-sans-serif, system-ui, sans-serif">
        .NET
      </text>
    </svg>
  )
}

export function CSharpSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="#68217A" />
      <text x="24" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="ui-sans-serif, system-ui, sans-serif">
        C#
      </text>
    </svg>
  )
}

export function CppSvg({ size = DEFAULT_ICON_SIZE }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="#00599C" />
      <text x="24" y="29.5" textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="800" fontFamily="ui-sans-serif, system-ui, sans-serif">
        C++
      </text>
    </svg>
  )
}

const IMAGE_MATCHERS = [
  ['html', 'html'],
  ['css', 'css'],
  ['node', 'nodejs'],
  ['express', 'express', 'skill-image invert-dark'],
  ['mongo', 'mongodb'],
  ['bootstrap', 'bootstrap'],
  ['python', 'python'],
  ['gemini', 'gemini'],
  ['openai', 'openai'],
  ['chatgpt', 'openai'],
  ['github', 'github'],
  ['vscode', 'vscode'],
  ['vs code', 'vscode'],
  ['figma', 'figma'],
  ['canva', 'canva'],
]

function SkillImage({ src, alt, className = 'skill-image', size = DEFAULT_ICON_SIZE }) {
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
    />
  )
}

function LucideBox({ size, children }) {
  return (
    <span className="skill-lucide-icon" style={{ width: size, height: size }}>
      {children}
    </span>
  )
}

export function renderTechVisual(rawName, size = DEFAULT_ICON_SIZE) {
  const n = String(rawName || '').toLowerCase().trim()
  const lucideSize = Math.max(24, size - 4)

  if (n.includes('react') && !n.includes('router')) return <ReactSvg size={size} />
  if (n.includes('tailwind')) return <TailwindSvg size={size} />
  if (n.includes('redux')) return <ReduxSvg size={size} />
  if (n.includes('vite')) return <ViteSvg size={size} />
  if (n.includes('redis')) return <RedisSvg size={size} />
  if (n.includes('vercel')) return <VercelSvg size={size} />
  if (n.includes('claude')) return <ClaudeSvg size={size} />
  if (n.includes('codex')) return <CodexSvg size={size} />
  if (n.includes('antigravity') || n.includes('anti-gravity')) return <AntiGravitySvg size={size} />
  if (n.includes('c++') || n.includes('cpp')) return <CppSvg size={size} />
  if (n.includes('c#') || n.includes('csharp')) return <CSharpSvg size={size} />
  if (n.includes('.net') || n.includes('dotnet') || n.includes('asp.net')) return <DotNetSvg size={size} />

  if (n.includes('javascript') || n === 'js') {
    return (
      <span
        style={{
          display: 'inline-grid',
          placeItems: 'center',
          width: size,
          height: size,
          borderRadius: 8,
          background: '#111827',
          overflow: 'hidden',
        }}
      >
        <img
          className="skill-image"
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          style={{ width: '100%', height: '100%', padding: 0, transform: 'scale(1.04)' }}
          src={SKILL_SVG.javascript.src}
          alt={rawName}
        />
      </span>
    )
  }

  for (const [needle, key, cls] of IMAGE_MATCHERS) {
    if (n.includes(needle) && SKILL_SVG[key]) {
      return <SkillImage src={SKILL_SVG[key].src} alt={rawName} className={cls || 'skill-image'} size={size} />
    }
  }

  if (n === 'c' || n === 'c language') return <SkillImage src={SKILL_SVG.c.src} alt={rawName} size={size} />
  if (n === 'git' || n.includes('git ')) return <SkillImage src={SKILL_SVG.git.src} alt={rawName} size={size} />
  if (n.includes('postman')) return <LucideBox size={size}><Send size={lucideSize} color="#ff6c37" /></LucideBox>
  if (n.includes('parcel')) return <LucideBox size={size}><Package size={lucideSize} color="#e6a15c" /></LucideBox>
  if (n.includes('firebase')) return <LucideBox size={size}><Flame size={lucideSize} color="#f59e0b" /></LucideBox>
  if (n.includes('socket') || n.includes('webrtc')) return <LucideBox size={size}><Radio size={lucideSize} color="#12c2e9" /></LucideBox>
  if (n.includes('jwt') || n.includes('bcrypt') || n.includes('zod')) return <LucideBox size={size}><ShieldCheck size={lucideSize} color="#e64157" /></LucideBox>
  if (n.includes('sql')) return <LucideBox size={size}><Database size={lucideSize} color="#415de6" /></LucideBox>
  if (n.includes('cloud') || n.includes('render')) return <LucideBox size={size}><Cloud size={lucideSize} color="#12c2e9" /></LucideBox>
  if (n.includes('api') || n.includes('rest') || n.includes('middleware')) return <LucideBox size={size}><Server size={lucideSize} color="#c471ed" /></LucideBox>
  if (n.includes('framer') || n.includes('router')) return <LucideBox size={size}><Layers size={lucideSize} color="#e64157" /></LucideBox>
  if (n.includes('razorpay') || n.includes('resend') || n.includes('nodemailer')) return <LucideBox size={size}><Wrench size={lucideSize} color="#415de6" /></LucideBox>
  if (n.includes('npm')) return <LucideBox size={size}><Box size={lucideSize} color="#cb3837" /></LucideBox>

  return <LucideBox size={size}><Code2 size={lucideSize} color="#415de6" /></LucideBox>
}
