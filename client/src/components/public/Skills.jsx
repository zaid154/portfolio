import { Box, Cloud, Code2, Cpu, Database, Flame, Layers, Package, Radio, Send, Server, ShieldCheck, Wrench } from 'lucide-react'
import { asArray } from '../../lib/site'
import { Reveal, StaggerGroup, StaggerItem } from '../ui'
import { SectionHeader } from './shared'

// Map CMS skill names to local SVGs (from the reference theme) or crisp icons.
const SKILL_SVG = {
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

// Inline brand SVGs for modern MERN / Cloud stack items not in the base SVG folder.
function ReactSvg() {
  return (
    <svg viewBox="-11.5 -10.23174 23 20.46348" width="52" height="52" aria-hidden="true">
      <circle cx="0" cy="0" r="2.05" fill="#61dafb" />
      <g stroke="#61dafb" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  )
}

function TailwindSvg() {
  return (
    <svg viewBox="0 0 54 33" width="52" height="52" aria-hidden="true">
      <path
        fill="#38bdf8"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M27 0c-7.2 0-11.7 3.6-13.5 10.8 2.7-3.6 5.85-4.95 9.45-4.05 2.054.513 3.522 2.004 5.147 3.653C30.744 13.09 33.808 16.2 40.5 16.2c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C36.756 3.11 33.692 0 27 0zM13.5 16.2C6.3 16.2 1.8 19.8 0 27c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C17.244 29.29 20.308 32.4 27 32.4c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C23.256 19.31 20.192 16.2 13.5 16.2z"
      />
    </svg>
  )
}

function ReduxSvg() {
  return (
    <svg viewBox="0 0 100 100" width="48" height="48" aria-hidden="true">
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

function ViteSvg() {
  return (
    <svg viewBox="0 0 256 257" width="46" height="46" aria-hidden="true">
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

function VercelSvg() {
  return (
    <svg viewBox="0 0 76 65" width="44" height="44" aria-hidden="true">
      <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor" />
    </svg>
  )
}

function RedisSvg() {
  return (
    <svg viewBox="0 0 32 32" width="46" height="46" aria-hidden="true">
      <path fill="#D82C20" d="M29.8 21.1l-12.5 5.1c-.8.3-1.8.3-2.6 0L2.2 21.1c-.4-.2-.4-.7 0-.9l12.5-5.1c.8-.3 1.8-.3 2.6 0l12.5 5.1c.4.2.4.7 0 .9z" />
      <path fill="#EF4444" d="M29.8 16.4l-12.5 5.1c-.8.3-1.8.3-2.6 0L2.2 16.4c-.4-.2-.4-.7 0-.9l12.5-5.1c.8-.3 1.8-.3 2.6 0l12.5 5.1c.4.2.4.7 0 .9z" />
      <path fill="#F87171" d="M29.8 11.7l-12.5 5.1c-.8.3-1.8.3-2.6 0L2.2 11.7c-.4-.2-.4-.7 0-.9l12.5-5.1c.8-.3 1.8-.3 2.6 0l12.5 5.1c.4.2.4.7 0 .9z" />
    </svg>
  )
}

const TOOL_KEYWORDS = ['git', 'github', 'vercel', 'render', 'gemini', 'openai', 'chatgpt', 'cloudinary', 'razorpay', 'resend', 'nodemailer', 'figma', 'canva', 'vscode', 'vs code', 'postman', 'parcel', 'vite']

function isToolItem(name) {
  const lower = name.toLowerCase()
  return TOOL_KEYWORDS.some((kw) => lower.includes(kw))
}

function renderTechVisual(rawName) {
  const n = rawName.toLowerCase()
  if (n.includes('react') && !n.includes('router')) return <ReactSvg />
  if (n.includes('tailwind')) return <TailwindSvg />
  if (n.includes('redux')) return <ReduxSvg />
  if (n.includes('vite')) return <ViteSvg />
  if (n.includes('redis')) return <RedisSvg />
  if (n.includes('vercel')) return <VercelSvg />
  if (n.includes('html')) return <img className="skill-image" src={SKILL_SVG.html.src} alt={rawName} />
  if (n.includes('css')) return <img className="skill-image" src={SKILL_SVG.css.src} alt={rawName} />
  if (n.includes('javascript') || n === 'js') {
    return (
      <span
        style={{
          display: 'inline-grid',
          placeItems: 'center',
          width: 46,
          height: 46,
          borderRadius: 6,
          background: '#111827',
          overflow: 'hidden',
        }}
      >
        <img
          className="skill-image"
          style={{ width: '100%', height: '100%', padding: 0, transform: 'scale(1.04)' }}
          src={SKILL_SVG.javascript.src}
          alt={rawName}
        />
      </span>
    )
  }
  if (n.includes('node')) return <img className="skill-image" src={SKILL_SVG.nodejs.src} alt={rawName} />
  if (n.includes('express')) return <img className="skill-image invert-dark" src={SKILL_SVG.express.src} alt={rawName} />
  if (n.includes('mongo')) return <img className="skill-image" src={SKILL_SVG.mongodb.src} alt={rawName} />
  if (n.includes('bootstrap')) return <img className="skill-image" src={SKILL_SVG.bootstrap.src} alt={rawName} />
  if (n.includes('python')) return <img className="skill-image" src={SKILL_SVG.python.src} alt={rawName} />
  if (n.includes('gemini')) return <img className="skill-image" src={SKILL_SVG.gemini.src} alt={rawName} />
  if (n.includes('openai') || n.includes('chatgpt')) return <img className="skill-image" src={SKILL_SVG.openai.src} alt={rawName} />
  if (n.includes('github')) return <img className="skill-image" src={SKILL_SVG.github.src} alt={rawName} />
  if (n === 'git' || n.includes('git ')) return <img className="skill-image" src={SKILL_SVG.git.src} alt={rawName} />
  if (n.includes('vscode') || n.includes('vs code')) return <img className="skill-image" src={SKILL_SVG.vscode.src} alt={rawName} />
  if (n.includes('figma')) return <img className="skill-image" src={SKILL_SVG.figma.src} alt={rawName} />
  if (n.includes('canva')) return <img className="skill-image" src={SKILL_SVG.canva.src} alt={rawName} />
  if (n.includes('postman')) return <Send size={40} color="#ff6c37" />
  if (n.includes('parcel')) return <Package size={40} color="#e6a15c" />
  if (n.includes('firebase')) return <Flame size={42} color="#f59e0b" />
  if (n.includes('socket') || n.includes('webrtc')) return <Radio size={42} color="#12c2e9" />
  if (n.includes('jwt') || n.includes('bcrypt') || n.includes('zod')) return <ShieldCheck size={42} color="#e64157" />
  if (n.includes('sql')) return <Database size={42} color="#415de6" />
  if (n.includes('cloud') || n.includes('render')) return <Cloud size={42} color="#12c2e9" />
  if (n.includes('api') || n.includes('rest') || n.includes('middleware')) return <Server size={42} color="#c471ed" />
  if (n.includes('asp.net')) return <Cpu size={42} color="#850dd5" />
  if (n.includes('framer') || n.includes('router')) return <Layers size={42} color="#e64157" />
  if (n.includes('razorpay') || n.includes('resend') || n.includes('nodemailer')) return <Wrench size={40} color="#415de6" />
  if (n.includes('npm')) return <Box size={40} color="#cb3837" />
  return <Code2 size={42} color="#415de6" />
}

export default function Skills({ site }) {
  const groups = site.skill || []
  const allItems = Array.from(new Set(groups.flatMap((g) => asArray(g.data.skills))))

  const coreSkills = allItems.filter((item) => !isToolItem(item))
  const toolItems = allItems.filter((item) => isToolItem(item))
  // Include VS Code so the Tools row mirrors the reference completeness if omitted in CMS
  if (!toolItems.some((t) => t.toLowerCase().replace(/\s+/g, '').includes('vscode'))) toolItems.push('VS Code')

  return (
    <>
      <section id="skills" className="section">
        <div className="container">
          <Reveal>
            <SectionHeader
              badge="What do I know?"
              title="Skills"
              subtitle="Here are some of the technologies that are part of my current stack:"
            />
          </Reveal>

          <StaggerGroup className="vj-tiles-grid">
            {coreSkills.map((name) => (
              <StaggerItem key={name} className="vj-tile glass">
                <div className="vj-tile-icon">{renderTechVisual(name)}</div>
                <p className="vj-tile-name">{name}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {toolItems.length > 0 && (
        <section id="tools" className="section grid-bg">
          <div className="container">
            <Reveal>
              <SectionHeader
                badge="What I use?"
                title="Tools"
                subtitle="Tech stack known? Here are tools and cloud platforms I ship with:"
              />
            </Reveal>

            <StaggerGroup className="vj-tiles-grid">
              {toolItems.map((name) => (
                <StaggerItem key={name} className="vj-tile glass">
                  <div className="vj-tile-icon">{renderTechVisual(name)}</div>
                  <p className="vj-tile-name">{name}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}
    </>
  )
}
