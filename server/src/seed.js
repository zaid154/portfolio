import slugify from 'slugify'
import { assertEnv } from './config/env.js'
import { connectDb } from './config/db.js'
import User from './models/User.js'
import { modelForType, scopeForType } from './models/contentModels.js'
import Message from './models/Message.js'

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
  name: process.env.ADMIN_NAME || 'Mohd Zaid',
  email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  password: process.env.ADMIN_PASSWORD || '',
}

// Cloudinary-hosted profile photo (folder: portfolio-cms).
const PROFILE_IMAGE =
  'https://res.cloudinary.com/uvxhwkuo/image/upload/v1783331204/portfolio-cms/profile'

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
        'Full Stack Web Developer with a BCA degree (73.14%, First Division) from IGNOU and 4 months of full-time internship experience at Humanoid Maker, building responsive React interfaces and integrating backend REST APIs. Independently developed and deployed 13+ full-stack MERN applications featuring JWT authentication, Redux state management, admin dashboards, and Razorpay payment integration.',
      primaryCta: 'View Selected Work',
      secondaryCta: 'Contact Me',
      floatOne: 'MERN Stack',
      floatTwo: 'Clean Code',
      image: PROFILE_IMAGE,
    },
  },

  // ── Stats ────────────────────────────────────────────────────────────────────
  { type: 'stat', title: '73.14%', order: 1, data: { value: '73.14%', label: 'BCA Aggregate (First Division)' } },
  { type: 'stat', title: '13+', order: 2, data: { value: '13+', label: 'MERN Web Apps Deployed' } },
  { type: 'stat', title: '4 Months', order: 3, data: { value: '4 Months', label: 'Full-Time Paid Internship' } },
  { type: 'stat', title: '7', order: 4, data: { value: '7', label: 'Verified Certifications' } },

  // ── About ────────────────────────────────────────────────────────────────────
  {
    type: 'about',
    title: 'About',
    order: 1,
    data: {
      summary:
        "I'm Mohd Zaid, a Full Stack Web Developer based in New Delhi with a Bachelor of Computer Applications (BCA) degree from IGNOU (73.14%, First Division — 2048 / 2800 marks). I completed a 4-month full-time paid MERN Stack internship at Humanoid Maker (Apr–Aug 2026), contributing to both front-end and back-end development using React.js, Node.js, Express.js, Tailwind CSS, and MongoDB. I have independently built and deployed 13+ full-stack MERN applications including Food Ninja, NexaMart, MockMate AI, NoteGenie, and ATS Resume Builder with JWT authentication, Redux state management, admin dashboards, and Razorpay payments.",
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
      skills: ['Git', 'GitHub', 'Postman', 'VS Code', 'Vite', 'Parcel', 'Vercel', 'Render'],
    },
  },

  // ── Projects ─────────────────────────────────────────────────────────────────
  {
    type: 'project',
    title: 'Food Ninja',
    order: 1,
    featured: true,
    data: {
      description:
        'Food Ordering Web Application — Developed a food ordering platform with 128 dishes across 11 categories, instant search, pure-veg filters, and pagination. Built persistent cart management with Redux Toolkit and localStorage, order status tracking (Placed, Preparing, Delivered), an admin menu dashboard, and printable receipts.',
      image: '',
      stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Redux Toolkit', 'Tailwind CSS', 'Parcel'],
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
        'Electronics E-Commerce Web Application — Built an electronics e-commerce platform with instant product search, category filtering, interactive cart, and user ratings. Implemented multi-step checkout with saved addresses, Razorpay payment gateway (UPI/Cards), Cash on Delivery, and an admin dashboard for managing products and orders.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345667/portfolio-cms/images/nexamart-65f846c4.png',
      stack: ['React 18', 'Vite', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Tailwind CSS', 'Context API', 'Razorpay'],
      liveUrl: 'https://nexamart-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/Nexa-Mart',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345667/portfolio-cms/images/nexamart-65f846c4.png',
        publicId: 'portfolio-cms/images/nexamart-65f846c4',
        resourceType: 'image',
      },
    },
  },
  {
    type: 'project',
    title: 'MockMate AI',
    order: 3,
    featured: true,
    data: {
      description:
        'Technical Interview Practice Platform — Built an interview practice platform across Frontend, Backend, Product, and Data tracks with voice dictation and code inputs. Implemented multi-factor rubric scoring for technical accuracy, trade-offs, and communication, along with PDF resume parsing, scorecard export, and question bookmarking.',
      image: '',
      stack: ['React 18', 'Vite', 'Node.js', 'Express.js', 'MongoDB Atlas', 'RESTful APIs', 'JWT', 'Tailwind CSS'],
      liveUrl: 'https://mockmate-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/Ai-Mock-Interview',
    },
  },
  {
    type: 'project',
    title: 'NoteGenie',
    order: 4,
    featured: true,
    data: {
      description:
        'AI Study Notes Marketplace — Architected digital study resource marketplace with protected PDF reader and Razorpay checkout. Integrated Gemini 2.5 AI for automated chapter summaries, interactive flashcards, and conceptual takeaways.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1783331196/portfolio-cms/notegenie.png',
      stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Razorpay', 'Gemini AI', 'Resend', 'Vercel', 'Render'],
      liveUrl: 'https://notegenie-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/NoteGenie',
    },
  },
  {
    type: 'project',
    title: 'ATS Resume Builder and Analyzer',
    order: 5,
    featured: true,
    data: {
      description:
        'ATS Resume Engine & Vector PDF Generator — Created real-time ATS resume editor with scoring engine, customizable typography, and client-side vector PDF generation ensuring 100% lossless layout formatting across parsers.',
      image: '',
      stack: ['React.js', 'Vite', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Zod', 'Nodemailer', 'Tailwind CSS'],
      liveUrl: 'https://atsresume-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/ATS-Resume-Builder',
    },
  },
  {
    type: 'project',
    title: 'DevMeet',
    order: 6,
    featured: true,
    data: {
      description:
        'Developer Networking & Real-Time Matchmaking — Full-stack networking platform featuring swipe-based matching, real-time Socket.io direct messaging, WebRTC 1-on-1 audio/video peer calling, tech-stack search filters, and admin moderation.',
      image: '',
      stack: ['React 19', 'Vite', 'Node.js', 'Express.js', 'Socket.io', 'WebRTC', 'MongoDB', 'Tailwind CSS'],
      liveUrl: 'https://devmeet-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/developer-meetups',
    },
  },
  {
    type: 'project',
    title: 'PeoplePay HR & Payroll EMS',
    order: 7,
    featured: false,
    data: {
      description:
        'Enterprise Payroll & HR System — Production workforce platform with real-time employee attendance tracking, multi-tier leave approval workflows, automated gross-to-net salary computation with deductions, and batch printable PDF payslips.',
      image: '',
      stack: ['React.js', 'Vite', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'REST API'],
      liveUrl: 'https://ems-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/Employee-Management-System',
    },
  },
  {
    type: 'project',
    title: 'YumRun Food Delivery',
    order: 8,
    featured: false,
    data: {
      description:
        'Food Ordering & Delivery Application — Full-stack food ordering app with interactive restaurant catalogs, categorized meal filtering, cart state management, checkout with order status tracking, and mobile-optimized UI.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345669/portfolio-cms/images/yumrun-7a923e40.jpg',
      stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
      liveUrl: 'https://yumrun-pro.vercel.app/',
      githubUrl: 'https://github.com/zaid154/YumRun',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345669/portfolio-cms/images/yumrun-7a923e40.jpg',
        publicId: 'portfolio-cms/images/yumrun-7a923e40',
        resourceType: 'image',
      },
    },
  },
  {
    type: 'project',
    title: 'Natifix',
    order: 9,
    featured: true,
    data: {
      description:
        'AI-Powered Streaming & Discovery — OTT platform with conversational Gemini AI movie assistant, real-time TMDB API catalog, categorized carousels, video trailer player, Firebase auth, and Redux Toolkit persistent watchlist state.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345670/portfolio-cms/images/natifix-bbae3550.png',
      stack: ['React 19', 'Redux Toolkit', 'Firebase Auth', 'Gemini AI', 'TMDB API', 'Tailwind CSS'],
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
    title: 'NexTalk',
    order: 10,
    featured: false,
    data: {
      description:
        'Real-Time P2P Communication Suite — Engineered instant messaging system with peer-to-peer WebRTC voice/video calls, inline voice notes, rich file transfers, pinned chats, message reactions, and live user presence indicators.',
      image: '',
      stack: ['React 19', 'Node.js', 'Express.js', 'MongoDB', 'Socket.io', 'WebRTC', 'Vite'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154/Share-System',
    },
  },
  {
    type: 'project',
    title: 'TrendyKart .NET Store',
    order: 10,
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
    title: 'Interactive Proposal App',
    order: 11,
    featured: false,
    data: {
      description:
        'Interactive and playful romantic web application built with responsive animations, interactive button behaviors, date planning flow, and celebratory particle animations.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345672/portfolio-cms/images/proposal-7d9b7d2b.png',
      stack: ['React.js', 'Framer Motion', 'HTML5', 'CSS3', 'JavaScript'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
    media: {
      image: {
        url: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345672/portfolio-cms/images/proposal-7d9b7d2b.png',
        publicId: 'portfolio-cms/images/proposal-7d9b7d2b',
        resourceType: 'image',
      },
    },
  },

  // ── Hidden / Draft Projects (Saved in CMS but hidden from public) ───────────
  {
    type: 'project',
    title: 'MZ Karigar',
    status: 'draft',
    order: 90,
    featured: false,
    data: {
      description:
        'Hyperlocal home services gig platform connecting urban households with verified local technicians (electricians, plumbers, mechanics, carpenters) within 30 minutes. Features upfront transparent rate cards, WhatsApp-first booking UX, technician partner registration, and instant payout workflows.',
      image: '',
      stack: ['React.js', 'Vite', 'Node.js', 'Express.js', 'MongoDB', 'REST API'],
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
    title: 'AI Image Generator',
    status: 'draft',
    order: 92,
    featured: false,
    data: {
      description:
        'Full-stack AI image generation web application allowing users to turn natural language prompts into high-resolution images. Features prompt customization, generation history, instant image downloads, and responsive design.',
      image: '',
      stack: ['React.js', 'Node.js', 'Express.js', 'OpenAI API', 'REST API'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
  },
  {
    type: 'project',
    title: 'QuizMaster Platform',
    status: 'draft',
    order: 93,
    featured: false,
    data: {
      description:
        'Dynamic quiz and assessment platform featuring timed questions, multi-domain categories (Frontend, Backend, Aptitude), instant score calculation, detailed solution reviews, and progress tracking.',
      image: '',
      stack: ['React 19', 'Node.js', 'Express.js', 'MongoDB', 'Razorpay', 'Tailwind CSS'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
    },
  },
  {
    type: 'project',
    title: 'TaskFlow MERN Task Manager',
    status: 'draft',
    order: 94,
    featured: false,
    data: {
      description:
        'Full-stack productivity tool with CRUD task capabilities, priority tags, status filtering (Active, Completed, Overdue), search, and persistent database storage with JWT authentication.',
      image: 'https://res.cloudinary.com/uvxhwkuo/image/upload/v1797345673/portfolio-cms/images/todo-af2ed982.png',
      stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Tailwind CSS'],
      liveUrl: '',
      githubUrl: 'https://github.com/zaid154',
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
      profileUrl: '',
      avatar: '',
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
      profileUrl: '',
      avatar: '',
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
  { type: 'socialLink', title: 'Email', order: 4, data: { platform: 'Email', url: 'mailto:zaidm1323@gmail.com' } },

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

  const adminCount = await User.countDocuments({ role: 'admin' })
  if (admin.email && admin.password) {
    const existingAdmin = await User.findOne({ email: admin.email })
    if (!existingAdmin) {
      await User.create(admin)
      console.log(`Created admin: ${admin.email}`)
    } else if (process.env.SEED_RESET_ADMIN === 'true' || process.argv.includes('--reset-admin')) {
      existingAdmin.password = admin.password
      existingAdmin.tokenVersion = (existingAdmin.tokenVersion || 0) + 1
      await existingAdmin.save()
      console.log(`Admin password updated (sessions revoked): ${admin.email}`)
    } else {
      console.log(`Admin already exists: ${admin.email} (password unchanged)`)
    }
  } else if (adminCount === 0) {
    throw new Error('No admin user exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running seed.')
  } else {
    console.log('Admin account already present; skipping credential setup.')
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

  console.log('Seed complete')
  process.exit(0)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
