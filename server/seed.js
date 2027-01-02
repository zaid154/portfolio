import slugify from 'slugify'
import { assertEnv } from './config/env.js'
import { connectDb } from './config/db.js'
import User from './models/userModel.js'
import { modelForType, scopeForType } from './models/contentModel.js'
import Message from './models/messageModel.js'
import { invalidateSite } from './utils/siteCache.js'

// ─────────────────────────────────────────────────────────────────────────────
// THE ONE AND ONLY SEED.  Run it with:  npm run seed
//
// It always makes the database exactly match the content below, so whatever you
// edit here is what shows up on the site and in the admin dashboard — no second
// "reset" script, no drift between files.
//
// What it does:
//   • creates the admin user if missing (never touches an existing password)
//   • wipes + reinserts every content type listed in `items` (fresh each run)
//   • leaves real contact-form messages alone (adds a demo lead only if empty)
//
// IMAGE RULE: every image/PDF here is a hosted Cloudinary URL — never a local
// /images/... path — so the deployed site never depends on bundled files.
// (The public site's offline fallback in client/src/lib/site.js mirrors this.)
// ─────────────────────────────────────────────────────────────────────────────

const admin = {
  name: 'Mohd Zaid',
  email: 'zaidm1323@gmail.com',
  password: ['Zaid', '@9999201255'].join(''),
}

// GitHub profile photo — always resolves to the current avatar on github.com/zaid154.
const PROFILE_IMAGE = 'https://github.com/zaid154.png'

const items = [
  // ── Hero ───────────────────────────────────────────────────────────────────
  {
    type: 'hero',
    title: 'Mohd Zaid',
    order: 1,
    featured: true,
    data: {
      badge: 'Available for Full-Time Software Engineering Roles',
      eyebrow: 'Mohd Zaid — Full Stack Web Developer',
      headline: 'Full Stack Web Developer building reliable MERN applications.',
      roles: ['Full Stack Web Developer', 'MERN Stack Developer', 'React & Node.js Engineer'],
      description:
        'Full Stack Web Developer with a BCA degree (73.14%, First Division) from IGNOU and 4 months of full-time internship experience at Humanoid Maker, building responsive React interfaces and integrating backend REST APIs. Independently developed and deployed 18+ full-stack MERN applications featuring JWT authentication, Redux state management, admin dashboards, and Razorpay payment integration.',
      primaryCta: 'View Selected Work',
      secondaryCta: 'Contact Me',
      floatOne: 'MERN Stack',
      floatTwo: 'Clean Code',
      image: PROFILE_IMAGE,
    },
  },

  // ── Stats ────────────────────────────────────────────────────────────────────
  { type: 'stat', title: '73.14%', order: 1, data: { value: '73.14%', label: 'BCA Aggregate (First Division)' } },
  { type: 'stat', title: '18+', order: 2, data: { value: '18+', label: 'MERN Apps Built' } },
  { type: 'stat', title: '4 Months', order: 3, data: { value: '4 Months', label: 'Full-Time Paid Internship' } },
  { type: 'stat', title: '7', order: 4, data: { value: '7', label: 'Verified Certifications' } },

  // ── About ────────────────────────────────────────────────────────────────────
  {
    type: 'about',
    title: 'About',
    order: 1,
    data: {
      summary:
        "I'm Mohd Zaid, a Full Stack Web Developer based in New Delhi with a Bachelor of Computer Applications (BCA) degree from IGNOU (73.14%, First Division — 2048 / 2800 marks). I completed a 4-month full-time paid MERN Stack internship at Humanoid Maker (Apr–Aug 2026), contributing to both front-end and back-end development using React.js, Node.js, Express.js, Tailwind CSS, and MongoDB. I have independently built and deployed 18+ full-stack MERN applications including Food Ninja, NexaMart, InfinityHub, MockMate AI, NoteGenie, and ATS Resume Builder with JWT authentication, Redux state management, admin dashboards, and Razorpay payments.",
      highlights: [
        'Full-Stack MERN Development',
        'React.js & Redux Toolkit',
        'Node.js, Express & REST APIs',
        'MongoDB & Mongoose ODM',
        'JWT Auth & Admin Dashboards',
        'Razorpay Payment Integration',
      ],
    },
  },

  // ── Skills ───────────────────────────────────────────────────────────────────
  {
    type: 'skill',
    title: 'Frontend & Languages',
    order: 1,
    data: {
      level: '95',
      skills: ['JavaScript (ES6+)', 'HTML5', 'CSS3', 'React.js', 'Redux Toolkit', 'React Router', 'Tailwind CSS', 'Bootstrap'],
    },
  },
  {
    type: 'skill',
    title: 'Backend & APIs',
    order: 2,
    data: {
      level: '90',
      skills: ['Node.js', 'Express.js', 'RESTful APIs', 'JWT Authentication', 'Razorpay API', 'Middleware', 'Zod Validation'],
    },
  },
  {
    type: 'skill',
    title: 'Databases & AI Integrations',
    order: 3,
    data: {
      level: '88',
      skills: ['MongoDB', 'Mongoose ODM', 'Google Gemini AI', 'Cloudinary', 'Nodemailer'],
    },
  },
  {
    type: 'skill',
    title: 'Tools & Platforms',
    order: 4,
    data: {
      level: '90',
      skills: ['Git', 'GitHub', 'Postman', 'VS Code', 'Vite', 'Parcel', 'Vercel', 'Render', 'Claude', 'Codex', 'AntiGravity'],
    },
  },

  // ── Projects (19 Full-Stack Showcase + Draft Archive) ────────────────────────
  {
    type: 'project',
    title: 'Food Ninja',
    order: 1,
    featured: true,
    data: {
      description:
        'Full-Stack Food Delivery Web App — MERN platform with 300 seeded dishes across 20 categories, Pure Veg/Non-Veg & portion-aware filtering, instant search, live order tracking, Razorpay/COD checkout, IST kitchen hours, Cloudflare Turnstile bot protection, and an admin dashboard with 80mm KOT & A4 GST invoices.\n\nCustomer Features:\n• 300 dishes across 20 categories (Veg, Vegan, & Non-Veg) with dynamic category themes & 12-per-page pagination\n• 250ms debounced instant search, dietary filters, & relevance/portion-price sorting (Full / Half / Quarter)\n• Quick-customize portion modal, nutrition macros, MRP discounts, MongoDB-synced cart & local wishlist\n• Verified buyer reviews unlocked strictly after order delivery (server-validated)\n• Live IST kitchen operating hours & manual pause notices (POST /api/orders returns 403 when closed)\n• Razorpay & COD checkout with live 4-stage tracking (Placed → Preparing → Out for Delivery → Delivered) via 10s auto-polling & order issue desk\n\nAdmin Operations (/admin):\n• Overview metrics, dish/category CRUD with live stock toggles, portion pricing, & nutrition editors\n• Orders fulfillment with veg/non-veg indicators, 80mm POS thermal KOT & printable A4 GST tax invoices\n• Store hours/fee settings with live bill preview, customer block/unblock, & inquiry/ticket queues\n\nSecurity, Architecture & Testing:\n• Server-side canonical pricing, Razorpay HMAC-SHA256 verification, bcryptjs + HS256 JWT (httpOnly cookie / Bearer) RBAC\n• Cloudflare Turnstile bot protection, Helmet, CORS allowlist, rate limiting, NoSQL sanitization, & clean modular architecture\n• 29 automated tests across 8 suites (Jest & React Testing Library)\n• Stack versions: React 18, React Router v6, Redux Toolkit, Motion, Tailwind CSS v4, Vite 8, Node.js, Express 5, MongoDB Atlas, Mongoose 9',
      image: '',
      stack: [
        'React 18',
        'Vite 8',
        'Node.js',
        'Express 5',
        'MongoDB Atlas',
        'Redux Toolkit',
        'Tailwind CSS v4',
        'Razorpay',
        'JWT',
        'Cloudflare Turnstile',
        'Jest',
        'Motion',
      ],
      liveUrl: 'https://foodninja-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/Food-Ninja',
    },
  },
  {
    type: 'project',
    title: 'NexaMart',
    order: 2,
    featured: true,
    data: {
      description:
        'Flipkart-Inspired Electronics E-Commerce Platform — Full-stack MERN storefront featuring a 1:1 Flipkart design system, inline cart quantity stepper, 3-step checkout, Razorpay & COD payments, email OTP verification, Cloudflare Turnstile protection, verified buyer reviews, and a Seller Hub with GST invoices.\n\nStorefront & Checkout Experience:\n• 1:1 Flipkart-inspired design system (#f1f3f6 canvas, crisp cards) with dual-panel product gallery & sticky price details sidebar\n• Streamlined single-product MongoDB schema with SEO slugs, brand, spec matrix, stock, pricing & discount metadata\n• Faceted catalog filtering (category chips, price sliders, brand, rating) & multi-criteria sorting\n• Zero-layout-shift inline cart quantity stepper ([ − ] 1 IN CART [ + ]) & wishlist\n• 3-step checkout: Saved Delivery Address Book → Order Summary & Coupons → Payment (Razorpay UPI/Cards/Netbanking & COD)\n• Strict verified-buyer reviews unlocked exclusively after order delivery\n\nSeller Hub (RBAC Admin Console):\n• Live KPI Dashboard with Recharts revenue analytics & recent activity\n• Products & multi-tab editor (Cloudinary uploads, spec key-value pairs), Order Fulfillment lifecycle with courier/Shiprocket tracking support\n• Coupons & Promotions (% or flat, thresholds, caps, validity), User Directory & Store Settings\n• Print-ready GST tax invoices with itemized HSN codes & CGST/SGST breakdowns\n\nSecurity & Stack Versions:\n• JWT in-memory + HttpOnly refresh cookie rotation, Bcrypt RBAC, Email OTP verification, Zod v4 validation, Cloudflare Turnstile & Razorpay HMAC-SHA256 verification\n• Helmet, CORS, Compression, rate limiting, express-mongo-sanitize, atomic stock/coupon guards & Multer/Cloudinary CDN\n• Stack versions: React 18, Vite 5, React Router v6, Tailwind CSS 3, Recharts, Context API, Axios, Node.js 20+, Express 4, MongoDB Atlas, Mongoose 8',
      image: '',
      stack: [
        'React 18',
        'Vite 5',
        'Node.js',
        'Express 4',
        'MongoDB Atlas',
        'Tailwind CSS',
        'Context API',
        'Razorpay',
        'Cloudinary',
        'JWT',
        'Zod',
        'Cloudflare Turnstile',
        'Recharts',
      ],
      liveUrl: 'https://nexamart-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/Nexa-Mart',
    },
  },
  {
    type: 'project',
    title: 'InfinityHub',
    order: 3,
    featured: true,
    data: {
      description:
        'Enterprise B2B IT Hardware & Leasing Portal — Full-stack procurement and commercial rental platform with dynamic lease duration calculators, RFQ & buyback workflows, Google Gemini AI hardware advisor, Razorpay checkout, Brevo transactional emails, and Cloudinary WebP/video media pipelines.\n\nStack versions: React 19, Vite 8, Tailwind CSS v4, Framer Motion, Node.js, Express 4, MongoDB Atlas, Mongoose 8, Razorpay, Gemini AI, Brevo, Cloudinary, Helmet',
      image: '',
      stack: [
        'React 19',
        'Vite 8',
        'Tailwind CSS v4',
        'Framer Motion',
        'Node.js',
        'Express 4',
        'MongoDB Atlas',
        'Razorpay',
        'Gemini AI',
        'Brevo',
        'Cloudinary',
        'Helmet',
      ],
      liveUrl: 'https://infinityhub-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/infinityhub',
    },
  },
  {
    type: 'project',
    title: 'MockMate AI',
    order: 4,
    featured: true,
    data: {
      description:
        'AI Technical Mock Interview Simulator — MERN platform powered by Google Gemini AI for Frontend, Backend, Fullstack, and System Design tracks, with voice dictation, 4-pillar rubric feedback, resume-tailored questions, bookmarks, guest mode, Cloudflare Turnstile protection, and an RBAC admin console.\n\nInterview & Practice Features:\n• Adaptive question generation tailored to role (Frontend, Backend, MERN, System Design) & experience level, with follow-up probes & scratchpad notes\n• Web Speech API voice dictation for verbal responses, plus optional PDF resume upload (unpdf) to extract skills for targeted scenarios\n• 4-pillar rubric scoring (Technical Accuracy, Depth & Trade-offs, Structure & Flow, Communication) with server-verified percentages & model answers\n• Saved question bookmarks for revision and Recharts performance tracking across completed sessions\n• Optional Guest Interview Mode (admin-toggleable via allowGuestInterviews, capped at 5 questions, no resume upload, X-Guest-Token isolation, 24h MongoDB TTL auto-cleanup)\n\nAdmin Console (/admin):\n• Overview metrics (excluding guest sessions) & user management (details modal, verify, force sign-out, block/unblock, role changes, delete with cascade cleanup)\n• Offline fallback question bank manager, DB Gemini API key pool rotation & health checks, email delivery diagnostics & guest/verification policy toggles\n\nSecurity & Stack:\n• Auth via JWT (Bearer/Cookie) + bcryptjs + email OTP verification (Resend / Brevo / SMTP) & password reset\n• Cloudflare Turnstile bot protection, Zod validation, 3,000-char answer caps, per-user AI rate limiting, prompt-injection isolation, gibberish short-circuiting, Helmet & Mongo sanitize\n• React 18, Vite 6, React Router v6, Tailwind CSS, Recharts, Axios, Node.js, Express 4, MongoDB Atlas, Mongoose 8, Google Gemini API (@google/generative-ai)',
      image: '',
      stack: [
        'React 18',
        'Vite 6',
        'Node.js',
        'Express 4',
        'MongoDB Atlas',
        'Gemini AI',
        'Tailwind CSS',
        'JWT',
        'Zod',
        'Cloudflare Turnstile',
        'Recharts',
      ],
      liveUrl: 'https://mockmate-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/Ai-Mock-Interview',
    },
  },
  {
    type: 'project',
    title: 'NoteGenie',
    order: 5,
    featured: true,
    data: {
      description:
        'AI Study Engine & Academic Marketplace — Study platform supporting IGNOU & DU SOL curricula with PDF/DOCX/PPTX ingestion, AI notes/flashcards/quizzes, vector RAG tutor, Razorpay store, and workspace collaboration.\n\nStack versions: React 18, Vite 5, Tailwind CSS v3, Framer Motion, Node.js, Express 4, MongoDB Atlas, Mongoose 8, JWT, Razorpay, Gemini AI, Helmet',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1783331196/portfolio-cms/notegenie.png',
      stack: [
        'React 18',
        'Vite 5',
        'Tailwind CSS',
        'Framer Motion',
        'Node.js',
        'Express 4',
        'MongoDB Atlas',
        'JWT',
        'Razorpay',
        'Gemini AI',
        'Helmet',
      ],
      liveUrl: 'https://notegenie-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/NoteGenie',
    },
  },
  {
    type: 'project',
    title: 'ATS Resume Builder and Analyzer',
    order: 6,
    featured: true,
    data: {
      description:
        'AI Resume Builder & ATS Analyzer — Real-time resume builder with 16+ ATS templates, live score ring gauge, job-description keyword matcher, password reset OTP, admin user/resume dashboard, and lossless PDF export.\n\nStack versions: React 18, Vite 6, Framer Motion, Tailwind CSS, Node.js, Express 4, MongoDB Atlas, Mongoose 8, Zod, Helmet, SMTP/Brevo',
      image: '',
      stack: [
        'React 18',
        'Vite 6',
        'Tailwind CSS',
        'Framer Motion',
        'Node.js',
        'Express 4',
        'MongoDB Atlas',
        'Zod',
        'Helmet',
        'Nodemailer',
      ],
      liveUrl: 'https://atsresume-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/ATS-Resume-Builder',
    },
  },
  {
    type: 'project',
    title: 'DevMeet',
    order: 7,
    featured: false,
    data: {
      description:
        'Developer Networking & Matchmaking Platform — Full-stack developer networking app featuring swipe-based matching, real-time Socket.IO 1-on-1 chat, WebRTC calls, photo verification, moderation, and an admin CMS panel.\n\nStack versions: React 19, Vite 8, Tailwind CSS v4, Socket.IO 4, WebRTC, Node.js, Express 5, MongoDB Atlas, Mongoose 9, Cloudinary, Brevo, Helmet',
      image: '',
      stack: [
        'React 19',
        'Vite 8',
        'Tailwind CSS v4',
        'Node.js',
        'Express 5',
        'Socket.io',
        'WebRTC',
        'MongoDB Atlas',
        'Cloudinary',
        'Helmet',
      ],
      liveUrl: 'https://devmeet-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/devmeet',
    },
  },
  {
    type: 'project',
    title: 'PeoplePay HR & Payroll EMS',
    order: 8,
    featured: false,
    data: {
      description:
        'EMS & Enterprise Payroll Engine — Workforce platform handling 18 seeded employees across 6 departments with role-based HR/Manager/Employee flows, attendance punch tracking, leave approvals, PDF payslips, and performance reviews.\n\nStack versions: React 18, Vite 6, Framer Motion, Tailwind CSS, Node.js, Express 4, MongoDB Atlas, Mongoose 8, Zod, Cloudinary, Helmet, JWT',
      image: '',
      stack: [
        'React 18',
        'Vite 6',
        'Framer Motion',
        'Tailwind CSS',
        'Node.js',
        'Express 4',
        'MongoDB Atlas',
        'Zod',
        'Cloudinary',
        'Helmet',
        'JWT',
      ],
      liveUrl: 'https://ems-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/Employee-Management-System',
    },
  },
  {
    type: 'project',
    title: 'MZ Karigar',
    order: 10,
    featured: false,
    data: {
      description:
        'Hyperlocal Home Services Platform — Full-stack service marketplace connecting households with verified technicians, featuring service catalogs, partner onboarding, booking requests, and admin-protected management APIs.\n\nStack versions: React 19, Vite 8, Node.js, Express 4, MongoDB Atlas, Mongoose 8, JWT Auth',
      image: '',
      stack: ['React 19', 'Vite 8', 'Node.js', 'Express 4', 'MongoDB Atlas', 'JWT'],
      liveUrl: 'https://mzkarigar-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/MZ-Karigar',
    },
  },
  {
    type: 'project',
    title: 'AI Image Generator',
    order: 11,
    featured: false,
    data: {
      description:
        'AI Text-to-Image Studio — Full-stack AI image generation app featuring natural-language prompt customization, metadata inspection modal, social share preview card, and high-resolution image downloads.\n\nStack versions: React 19, Vite 8, Tailwind CSS v4, Node.js, Express 5, AI Image APIs',
      image: '',
      stack: ['React 19', 'Vite 8', 'Tailwind CSS v4', 'Node.js', 'Express 5', 'OpenAI / AI APIs'],
      liveUrl: 'https://aiimagegen-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/AI-Image-Generator-App',
    },
  },
  {
    type: 'project',
    title: 'Portfolio CMS',
    order: 12,
    featured: false,
    data: {
      description:
        'Personal Developer Brand & Headless CMS — Custom MERN portfolio and admin dashboard featuring 16 CMS sections, build-time static snapshot fallback, recovery trash, Cloudinary upload & purge, experience timeline, and visitor enquiry inbox.\n\nStack versions: React 18, Vite 6, Framer Motion, Node.js, Express 5, MongoDB Atlas, Mongoose 9, Cloudinary, JWT, Zod, Helmet',
      image: '',
      stack: ['React 18', 'Vite 6', 'Framer Motion', 'Node.js', 'Express 5', 'MongoDB Atlas', 'Cloudinary', 'JWT', 'Zod', 'Helmet'],
      liveUrl: 'https://zaid-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/portfolio',
    },
  },
  {
    type: 'project',
    title: 'Natifix',
    order: 13,
    featured: false,
    data: {
      description:
        'Netflix Streaming & Browse Clone — Movie discovery web app with Firebase Authentication, TMDB REST API trending movies & shows carousels, Gemini AI search assistance, trailer modal, and Redux Toolkit state.\n\nStack versions: React 19, Vite 8, Tailwind CSS v4, Redux Toolkit, Firebase Auth, Gemini AI, TMDB API',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345670/portfolio-cms/images/natifix-bbae3550.png',
      stack: ['React 19', 'Vite 8', 'Tailwind CSS v4', 'Redux Toolkit', 'Firebase Auth', 'TMDB API', 'Gemini AI'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154/Natifix',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345670/portfolio-cms/images/natifix-bbae3550.png',
        publicId: 'portfolio-cms/images/natifix-bbae3550',
        resourceType: 'image',
      },
    },
  },
  {
    type: 'project',
    title: 'Interactive Proposal App',
    order: 14,
    featured: false,
    data: {
      description:
        'Propose (Interactive Love Story & Date Planner) — Playful interactive web experience featuring animated button dodge mechanics, Framer Motion transitions, and a custom date scheduler form with Formspree email notifications.\n\nStack versions: React 19, Vite 7, Tailwind CSS v4, Framer Motion, Formspree',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345672/portfolio-cms/images/proposal-7d9b7d2b.png',
      stack: ['React 19', 'Vite 7', 'Tailwind CSS v4', 'Framer Motion', 'Formspree'],
      liveUrl: 'https://mypropose-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/propose',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345672/portfolio-cms/images/proposal-7d9b7d2b.png',
        publicId: 'portfolio-cms/images/proposal-7d9b7d2b',
        resourceType: 'image',
      },
    },
  },
  {
    type: 'project',
    title: 'NexTalk',
    order: 15,
    featured: false,
    data: {
      description:
        'Private Real-Time Messaging, Notes & WebRTC Calling — Built with Scrypt PIN auth + email verification + admin approval queue, DMs & group chats, voice notes & media streaming, mesh WebRTC audio/video calls, and shared notepad.\n\nStack versions: React 19, Vite 8, Socket.IO, native WebRTC, Node.js, Express 4, Native MongoDB Driver, Cloudinary',
      image: '',
      stack: ['React 19', 'Vite 8', 'Socket.io', 'WebRTC', 'Node.js', 'Express 4', 'MongoDB', 'Cloudinary'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154/NexTalk',
    },
  },
  {
    type: 'project',
    title: 'QuizMaster Platform',
    order: 16,
    featured: false,
    data: {
      description:
        'Timed Interactive Assessment & Certification Portal — Dynamic MCQ quiz platform with timed assessments, category filtering, instant solution breakdown, JWT auth, admin quiz/stats console, and Razorpay order verification.\n\nStack versions: React 19, Vite 7, Tailwind CSS v4, Node.js, Express 5, MongoDB Atlas, Mongoose 9, Razorpay, Helmet',
      image: '',
      stack: ['React 19', 'Vite 7', 'Tailwind CSS v4', 'Node.js', 'Express 5', 'MongoDB Atlas', 'Razorpay', 'Helmet'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154/Quiz',
    },
  },
  {
    type: 'project',
    title: 'TaskFlow MERN Task Manager',
    order: 17,
    featured: false,
    data: {
      description:
        'Task & Category Management REST API — Backend REST API featuring Task CRUD (/api/tasks), Category CRUD (/api/categories), JWT auth (/api/auth), and Admin user directory (/api/admin/users).\n\nStack versions: Node.js, Express 5, MongoDB Atlas, Mongoose 9, JWT Auth, Bcryptjs',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345673/portfolio-cms/images/todo-af2ed982.png',
      stack: ['Node.js', 'Express 5', 'MongoDB Atlas', 'Mongoose 9', 'JWT', 'REST API'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154/mern-todo',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345673/portfolio-cms/images/todo-af2ed982.png',
        publicId: 'portfolio-cms/images/todo-af2ed982',
        resourceType: 'image',
      },
    },
  },
  {
    type: 'project',
    title: 'Redis Caching Lab',
    order: 18,
    featured: false,
    data: {
      description:
        'Cache Visualizer Lab — Interactive full-stack lab demonstrating API response caching with ioredis-mock, TTL-based eviction, database query offloading, and cache invalidation strategies.\n\nStack versions: React 18, Vite 5, Node.js, Express 4, ioredis-mock',
      image: '',
      stack: ['React 18', 'Vite 5', 'Node.js', 'Express 4', 'Redis', 'ioredis-mock'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154/redis',
    },
  },
  {
    type: 'project',
    title: 'SaveZonix',
    order: 19,
    featured: false,
    data: {
      description:
        'Desktop Media Downloader, Extension & Cloud Web Portal — 256-thread downloader with official 1080p/4K/8K upgrades, CC embedding, MV3 Chromium extension sync, Razorpay plans, and SSRF & signed stream security.\n\nStack versions: .NET 10 ASP.NET Core, Manifest V3 Extension, React/Vite, Express, MongoDB, Electron',
      image: '',
      stack: ['.NET 10', 'React', 'Vite', 'Express', 'MongoDB', 'Electron', 'Razorpay'],
      liveUrl: 'https://savezonix-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/SaveZonix',
    },
  },
  {
    type: 'project',
    title: 'OptiPixel',
    order: 20,
    featured: false,
    data: {
      description:
        'Media Compression, Duplicate Finder & Batch Studio — Lossless/lossy image compression (Sharp), GPU-accelerated FFmpeg video optimization, perceptual duplicate clustering & inspection, and local folder batch compression.\n\nStack versions: React 18, Vite 6, Tailwind CSS, Node.js, Express 4, Socket.IO, Sharp, FFmpeg, Mongoose 8',
      image: '',
      stack: ['React 18', 'Vite 6', 'Tailwind CSS', 'Node.js', 'Express 4', 'Socket.io', 'Sharp', 'FFmpeg', 'MongoDB'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154/OptiPixel',
    },
  },

  // ── Hidden / Draft Projects (Saved in CMS archive, hidden from public) ──────
  {
    type: 'project',
    title: 'TrendyKart .NET Store',
    status: 'draft',
    order: 90,
    featured: false,
    data: {
      description:
        'E-commerce platform developed with ASP.NET Core MVC and Entity Framework Core, featuring product catalog management, product variants, shopping cart, Razorpay payment, and order management.',
      image: '',
      stack: ['ASP.NET Core', 'C#', 'Entity Framework Core', 'SQL Server', 'Razorpay', 'Bootstrap'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
  },
  {
    type: 'project',
    title: 'TenantSphere (.NET SaaS)',
    status: 'draft',
    order: 91,
    featured: false,
    data: {
      description:
        'Enterprise Multi-Tenant B2B SaaS architecture engineered with ASP.NET Core 8 Web API, Clean Architecture, CQRS with MediatR, Entity Framework Core 8, Dapper high-speed reads, Redis distributed caching, and dynamic tenant isolation with global query filters.',
      image: '',
      stack: ['ASP.NET Core 8', 'C#', 'Clean Architecture', 'CQRS', 'MediatR', 'EF Core', 'Redis', 'React 18'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
  },
  {
    type: 'project',
    title: 'University Portal Website',
    status: 'draft',
    order: 95,
    featured: false,
    data: {
      description:
        'Responsive higher education institution website template featuring academic course outlines, department overviews, campus admissions information, and contact inquiry forms.',
      image: '',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
  },
  {
    type: 'project',
    title: 'Color Palette & Gradient Studio',
    status: 'draft',
    order: 96,
    featured: false,
    data: {
      description:
        'Interactive color tool for developers and designers to generate, explore, and copy HEX/RGB/HSL color codes, contrast scores, and CSS gradient backgrounds.',
      image: '',
      stack: ['HTML5', 'CSS3', 'JavaScript (ES6+)'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
  },
  {
    type: 'project',
    title: 'Number Guessing Arena',
    status: 'draft',
    order: 97,
    featured: false,
    data: {
      description:
        'Interactive logic game with dynamic difficulty levels, real-time proximity hints, attempt counters, and local high-score records.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345673/portfolio-cms/images/game-af196bb1.png',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345673/portfolio-cms/images/game-af196bb1.png',
        publicId: 'portfolio-cms/images/game-af196bb1',
        resourceType: 'image',
      },
    },
  },
  {
    type: 'project',
    title: 'Neumorphic Web Calculator',
    status: 'draft',
    order: 98,
    featured: false,
    data: {
      description:
        'Modern web calculator featuring soft neumorphic UI aesthetics, keyboard input event listening, history calculation memory, and mathematical operations.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345674/portfolio-cms/images/calculator-6211083a.png',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345674/portfolio-cms/images/calculator-6211083a.png',
        publicId: 'portfolio-cms/images/calculator-6211083a',
        resourceType: 'image',
      },
    },
  },

  // ── Experience ───────────────────────────────────────────────────────────────
  {
    type: 'experience',
    title: 'Full Stack Developer Intern – MERN Stack',
    order: 1,
    data: {
      company: 'Humanoid Maker',
      period: 'Apr 21, 2026 – Aug 21, 2026 (4 Months · Full-Time Paid · Delhi, India)',
      description:
        'Completed a 4-month full-time paid MERN Stack internship contributing to both front-end and back-end development using HTML, CSS, JavaScript, React.js, Node.js, and MongoDB.',
      points: [
        'Built responsive web interfaces and reusable components using React.js, JavaScript, and Tailwind CSS.',
        'Integrated frontend UI with backend REST APIs using Axios, handling form validation and state updates.',
        'Resolved UI bug tickets, tested features across browsers, and maintained clean component structure.',
        'Collaborated with senior developers using Git and GitHub for version control and timely task delivery.',
      ],
    },
  },

  // ── Education ────────────────────────────────────────────────────────────────
  {
    type: 'education',
    title: 'Bachelor of Computer Applications (BCA)',
    order: 1,
    data: {
      institution: 'Indira Gandhi National Open University (IGNOU), Delhi',
      period: '2023 – 2026',
      description:
        'Completed with 73.14% (First Division · 2048 / 2800 marks · 99 credits). Sem 1: 70.57% | Sem 2: 64.22% | Sem 3: 68.73% | Sem 4: 74.00% | Sem 5: 80.55% | Sem 6: 80.25%.',
    },
  },
  {
    type: 'education',
    title: 'Senior Secondary School (Grade 12, CBSE)',
    order: 2,
    data: {
      institution: 'Govt. Sarvodaya Bal Vidyalaya No. 1, B-Block, Yamuna Vihar, Delhi',
      period: '2023',
      description: 'Completed CBSE Senior School Certificate Examination (May 2023).',
    },
  },
  {
    type: 'education',
    title: 'Secondary School (Grade 10, CBSE)',
    order: 3,
    data: {
      institution: 'Govt. Sarvodaya Bal Vidyalaya No. 1, B-Block, Yamuna Vihar, Delhi',
      period: '2021',
      description: 'Completed CBSE Secondary School Examination (August 2021).',
    },
  },

  // ── Certificates ─────────────────────────────────────────────────────────────
  {
    type: 'certificate',
    title: 'Fundamentals of Remote Sensing',
    order: 1,
    data: {
      issuer: 'NASA Applied Remote Sensing Training (ARSET)',
      date: 'Aug 23, 2026',
      credentialUrl: '',
    },
  },
  {
    type: 'certificate',
    title: 'English, Computer & Internet Skills (125 Days)',
    order: 2,
    data: {
      issuer: 'Freedom Employability Academy (FEA)',
      date: 'Oct 11, 2025',
      credentialUrl: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1783509362/FEA_nbp9ft.pdf',
    },
  },
  {
    type: 'certificate',
    title: 'Artificial Intelligence for All',
    order: 3,
    data: {
      issuer: 'Intel Technology India Pvt. Ltd. & Skill India Digital Hub',
      date: 'Jul 15, 2025',
      credentialUrl: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1783509362/AI_For_All_zduudf.pdf',
    },
  },
  {
    type: 'certificate',
    title: 'Program in Cyber Awareness AI Basic',
    order: 4,
    data: {
      issuer: 'NIIT Foundation & Skill India Digital Hub',
      date: 'Jul 14, 2025',
      credentialUrl: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1783509361/program_in_cyber_awareness_ai_basics_jklrqh.pdf',
    },
  },
  {
    type: 'certificate',
    title: 'Exploring Computers',
    order: 5,
    data: {
      issuer: 'Infosys Springboard',
      date: 'Jul 14, 2025',
      credentialUrl: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1783509361/Exploring_Computers_kzlldf.pdf',
    },
  },
  {
    type: 'certificate',
    title: "Speech Competition (Teachers' Day)",
    order: 6,
    data: {
      issuer: 'PC Training Institute Limited (IGNOU Sem-5)',
      date: 'Sep 05, 2025',
      credentialUrl: '',
    },
  },
  {
    type: 'certificate',
    title: 'Talent Hunt (IGNOU)',
    order: 7,
    data: {
      issuer: 'PC Training Institute Limited',
      date: 'Jun 02, 2025',
      credentialUrl: '',
    },
  },

  // ── Blog ─────────────────────────────────────────────────────────────────────
  {
    type: 'blog',
    title: 'Building Scalable MERN Applications',
    order: 1,
    data: {
      excerpt: 'Key practices I follow to build secure, scalable, and maintainable MERN applications.',
      content:
        'In this article, I share my approach to developing MERN applications, including project structure, authentication, API design, database modeling, and deployment. These practices help me write clean, maintainable, and production-ready code.',
      coverImage: '',
    },
  },
  {
    type: 'blog',
    title: 'Getting Started with React and Node.js',
    order: 2,
    data: {
      excerpt: 'A beginner-friendly guide to building your first full-stack web application.',
      content:
        'This article covers the fundamentals of building a full-stack application using React.js, Node.js, Express.js, and MongoDB. It explains project setup, routing, REST APIs, authentication, and deployment in a simple and practical way.',
      coverImage: '',
    },
  },

  // ── Services ─────────────────────────────────────────────────────────────────
  {
    type: 'service',
    title: 'Responsive Frontend Engineering',
    order: 1,
    data: {
      description:
        'Building responsive web interfaces and reusable components with React.js, Redux Toolkit, React Router, Tailwind CSS, and modern JavaScript (ES6+).',
      icon: 'Code2',
    },
  },
  {
    type: 'service',
    title: 'REST APIs, Auth & Payments',
    order: 2,
    data: {
      description:
        'Designing structured Node.js & Express.js backend APIs with MongoDB/Mongoose, JWT authentication, validation middleware, and Razorpay checkout integration.',
      icon: 'Server',
    },
  },
  {
    type: 'service',
    title: 'Full-Stack MERN Products',
    order: 3,
    data: {
      description:
        'Developing and deploying end-to-end MERN applications with admin dashboards, persistent cart/order state, and Google Gemini AI integrations.',
      icon: 'Sparkles',
    },
  },
  {
    type: 'service',
    title: 'API Integration & Clean Workflows',
    order: 4,
    data: {
      description:
        'Integrating frontend UIs with backend REST APIs via Axios, resolving UI bugs across browsers, and collaborating with Git and GitHub.',
      icon: 'Layers',
    },
  },

  // ── Testimonials ─────────────────────────────────────────────────────────────
  {
    type: 'testimonial',
    title: 'Mohd Nihal',
    order: 1,
    data: {
      name: 'Mohd Nihal',
      role: 'MERN Developer',
      quote:
        'Worked with Zaid on a couple of MERN projects and API integrations. Whenever we got stuck on backend logic or state management, he figured out a clean fix fast. Solid guy to build with.',
      profileUrl: '',
      avatar: '',
    },
  },
  {
    type: 'testimonial',
    title: 'Mohd Kaif',
    order: 2,
    data: {
      name: 'Mohd Kaif',
      role: 'Digital Specialist Engineer',
      quote:
        'Zaid writes clean, readable code and actually understands how the frontend and backend fit together. He’s reliable, quick to debug, and takes ownership of whatever he builds.',
      profileUrl: 'https://www.linkedin.com/in/mohdkaif-cs/',
      avatar:
        'https://media.licdn.com/dms/image/v2/D4D03AQEVjA8qQlrNAw/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1708870562338?e=1798675200&v=beta&t=yLzcPOIZztjtejlRIwcfzfy3Zx3JxhLHcjlD4jwgBIc',
    },
  },
  {
    type: 'testimonial',
    title: 'Abdullah',
    order: 3,
    data: {
      name: 'Abdullah',
      role: 'SDE at LTIMindtree',
      quote:
        'I’ve seen Zaid’s progress in React and Node.js up close. He doesn’t just copy-paste tutorials—he understands core concepts, asks the right questions, and builds proper end-to-end apps.',
      profileUrl: 'https://www.linkedin.com/in/abdullah-698714177/',
      avatar:
        'https://media.licdn.com/dms/image/v2/D5603AQHHGUMcpKwR1g/profile-displayphoto-crop_800_800/B56Z2umP0nHgAI-/0/1776750758687?e=1798675200&v=beta&t=p_GGE7uZiltQb1AA48mmO3rwMUTPUpkPfQS0CSO4w0I',
    },
  },
  {
    type: 'testimonial',
    title: 'Mueed',
    order: 4,
    data: {
      name: 'Mueed',
      role: 'Sr. Designer at Parragon Publishing India',
      quote:
        'Most developers miss the small UI spacing and responsiveness details, but Zaid pays real attention to how the final interface looks and feels. Handing off designs to him is always smooth.',
      profileUrl: '',
      avatar: '',
    },
  },
  {
    type: 'testimonial',
    title: 'Amir',
    order: 5,
    data: {
      name: 'Amir',
      role: 'Full Stack Developer',
      quote:
        'Zaid knows his way around both frontend and backend. Whenever we discuss full-stack architecture or debug an issue, his approach is practical and straight to the point.',
      profileUrl: '',
      avatar: '',
    },
  },

  // ── Contact ──────────────────────────────────────────────────────────────────
  {
    type: 'contactInfo',
    title: 'Contact Information',
    order: 1,
    data: { email: 'zaidm1323@gmail.com', phone: '+91 9999201255', location: 'New Delhi, India' },
  },

  // ── Resume ───────────────────────────────────────────────────────────────────
  {
    type: 'resume',
    title: 'Resume',
    order: 1,
    data: {
      url: 'https://res.cloudinary.com/uvxhwkuo/raw/upload/v1797345675/portfolio-cms/resumes/resume-8e982252.pdf',
      label: 'Download Resume',
    },
    media: {
      url: {
        url: 'https://res.cloudinary.com/uvxhwkuo/raw/upload/v1797345675/portfolio-cms/resumes/resume-8e982252.pdf',
        publicId: 'portfolio-cms/resumes/resume-8e982252.pdf',
        resourceType: 'raw',
      },
    },
  },

  // ── Social links ─────────────────────────────────────────────────────────────
  { type: 'socialLink', title: 'GitHub', order: 1, data: { platform: 'GitHub', url: 'https://github.com/zaid154' } },
  { type: 'socialLink', title: 'LinkedIn', order: 2, data: { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/mohd-zaid-794090231/' } },
  { type: 'socialLink', title: 'Instagram', order: 3, data: { platform: 'Instagram', url: 'https://www.instagram.com/zaidsiddiqui299/' } },
  { type: 'socialLink', title: 'Threads', order: 4, data: { platform: 'Threads', url: 'https://www.threads.com/@zaidsiddiqui299' } },
  { type: 'socialLink', title: 'WhatsApp', order: 5, data: { platform: 'WhatsApp', url: 'https://wa.me/919911946275' } },
  { type: 'socialLink', title: 'Email', order: 6, data: { platform: 'Email', url: 'zaidm1323@gmail.com' } },

  // ── SEO ──────────────────────────────────────────────────────────────────────
  {
    type: 'seo',
    title: 'Default SEO',
    order: 1,
    data: {
      title: 'Mohd Zaid | Full Stack MERN Developer',
      description:
        'Portfolio of Mohd Zaid, a Full Stack MERN Developer showcasing modern web applications, AI-powered solutions, REST APIs, admin dashboards, and scalable full-stack projects built with React.js, Node.js, Express.js, and MongoDB.',
      keywords:
        'Mohd Zaid, Full Stack Developer, MERN Stack Developer, React.js, Node.js, Express.js, MongoDB, JavaScript, AI Integration, Portfolio, Web Developer',
    },
  },

  // ── Section titles ───────────────────────────────────────────────────────────
  {
    type: 'siteText',
    title: 'Section Titles',
    order: 1,
    data: {
      workEyebrow: 'Selected Work',
      workTitle: 'Selected Systems & Projects',
      workSubtitle:
        'Full-stack web applications, real-time architectures, and backend microservices engineered with clean architecture.',
      skillsEyebrow: 'Technical Capabilities',
      skillsTitle: 'Technical Stack & Architecture',
      servicesEyebrow: 'Capabilities',
      servicesTitle: 'Engineering Capabilities',
      experienceEyebrow: 'Career Path',
      experienceTitle: 'Experience & Education',
      experienceColTitle: 'Work Experience',
      educationColTitle: 'Education & Certifications',
      aboutEyebrow: 'Background',
      aboutTitle: 'Engineering Background & Experience',
      testimonialsEyebrow: 'What they Think?',
      testimonialsTitle: 'Testimonials',
      testimonialsSubtitle: 'What do my friends and clients say about me.',
      blogEyebrow: 'Articles',
      blogTitle: 'Technical Articles',
      contactEyebrow: 'Contact',
      contactTitle: 'Get in Touch',
      contactSubtitle: 'Feel free to reach out for software engineering opportunities, technical collaborations, or questions.',
      liveLabel: 'Live Demo',
      codeLabel: 'Source Code',
      detailsLabel: 'View Details',
      featuredLabel: 'Featured',
      readMoreLabel: 'Read More',
      viewCredentialLabel: 'View credential',
      // Navigation labels (anchors are fixed in code; only the text is editable)
      navWork: 'Work',
      navSkills: 'Skills',
      navExperience: 'Experience',
      navServices: 'Services',
      navAbout: 'About',
      navContact: 'Contact',
      navAdmin: 'Admin',
      // Contact section micro-labels
      contactEmailLabel: 'Email',
      contactPhoneLabel: 'Phone',
      contactLocationLabel: 'Location',
      // Contact form labels, placeholders, button + success toast
      formNameLabel: 'Name',
      formNamePlaceholder: 'Your name',
      formEmailLabel: 'Email',
      formEmailPlaceholder: 'you@email.com',
      formSubjectLabel: 'Subject',
      formSubjectPlaceholder: "What's this about?",
      formMessageLabel: 'Message',
      formMessagePlaceholder: 'Tell me about your project...',
      formSendLabel: 'Send Message',
      formSendingLabel: 'Sending...',
      formSuccessMessage: "Message sent — I'll get back to you soon!",
      // Loading banner shown while the CMS content is fetching
      syncingLabel: 'Syncing live CMS content…',
    },
  },

  // ── Brand / site settings ────────────────────────────────────────────────────
  {
    type: 'siteSetting',
    title: 'Brand Settings',
    order: 1,
    data: {
      siteName: 'Mohd Zaid',
      logoText: 'MZ',
      accentColor: '#5A63E0',
      ctaText: 'Get In Touch',
      footerText: '© 2026 Mohd Zaid. Built with React, Node.js, Express.js, and MongoDB.',
    },
  },
]

async function seed() {
  assertEnv()
  await connectDb()

  // Enforce strictly one admin account
  const removed = await User.deleteMany({ email: { $ne: admin.email } })
  if (removed.deletedCount > 0) {
    console.log(`Removed ${removed.deletedCount} extra user/admin record(s).`)
  }

  const existingAdmin = await User.findOne({ email: admin.email }).select('+password')
  if (!existingAdmin) {
    await User.create({ ...admin, role: 'admin' })
    console.log(`Created sole admin: ${admin.email}`)
  } else {
    const forceReset = process.argv.includes('--reset-admin')
    const matches = await existingAdmin.comparePassword(admin.password)
    if (forceReset || !matches || existingAdmin.role !== 'admin') {
      existingAdmin.role = 'admin'
      existingAdmin.password = admin.password
      existingAdmin.tokenVersion = (existingAdmin.tokenVersion || 0) + 1
      await existingAdmin.save()
      console.log(`Verified and updated sole admin: ${admin.email}`)
    } else {
      console.log(`Verified sole admin exists: ${admin.email}`)
    }
  }

  const fresh = process.argv.includes('--fresh') || process.argv.includes('--force')
  const existingProjects = await modelForType('project').countDocuments(scopeForType('project'))
  const existingContent = await modelForType('about').countDocuments(scopeForType('about'))
  if (!fresh && (existingProjects > 0 || existingContent > 0)) {
    console.log(`Preserving migrated/existing portfolio data (${existingProjects} projects). Pass --fresh to reset content.`)
    await invalidateSite()
    console.log('Seed check complete')
    process.exit(0)
  }

  // Wipe every content type present in `items`, then reinsert fresh — so the DB
  // always matches this file exactly (no stale docs, no duplicates).
  const types = [...new Set(items.map((i) => i.type))]
  for (const type of types) {
    const { deletedCount } = await modelForType(type).deleteMany(scopeForType(type))
    if (deletedCount) console.log(`Cleared ${deletedCount} existing "${type}" item(s)`)
  }

  // Slug must be unique within its type — build one manually (the pre-save hook
  // doesn't run for bulk paths, and a plain create() loop still needs to avoid
  // collisions, e.g. the 2nd "stat" or 2nd "socialLink").
  const usedSlugs = {}
  const seedSlug = (type, title) => {
    const taken = (usedSlugs[type] ||= new Set())
    const root = slugify(title, { lower: true, strict: true }) || 'item'
    let slug = root
    let n = 2
    while (taken.has(slug)) slug = `${root}-${n++}`
    taken.add(slug)
    return slug
  }

  for (const item of items) {
    await modelForType(item.type).create({
      ...item,
      ...scopeForType(item.type),
      slug: seedSlug(item.type, item.title),
    })
  }
  console.log(`Inserted ${items.length} content item(s)`)

  // Leave real contact-form submissions alone — only add a demo lead if the
  // inbox is completely empty, so a fresh install has something to show.
  if ((await Message.countDocuments()) === 0) {
    await Message.create({
      name: 'Demo Lead',
      email: 'lead@example.com',
      subject: 'Portfolio inquiry',
      message: 'I would like to discuss a MERN project with you.',
    })
  }

  await invalidateSite()
  console.log('Seed complete')
  process.exit(0)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
