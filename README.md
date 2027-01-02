# Mohd Zaid — Full-Stack MERN Portfolio & CMS

Modern full-stack developer portfolio powered by a custom MERN CMS (`React + Vite + Express + MongoDB`), designed with a frosted-glass wave aesthetic across dark and light modes. Manage content, project links, resume uploads, and contact enquiries directly from the protected Admin Dashboard without editing source code.

- **Live Portfolio:** [zaid-pro.vercel.app](https://zaid-pro.vercel.app)
- **GitHub:** [github.com/zaid154](https://github.com/zaid154)
- **LinkedIn:** [linkedin.com/in/mohd-zaid-794090231](https://www.linkedin.com/in/mohd-zaid-794090231/)
- **Instagram:** [instagram.com/zaidsiddiqui299](https://www.instagram.com/zaidsiddiqui299/)
- **Email:** [zaidm1323@gmail.com](mailto:zaidm1323@gmail.com)

## Highlights & Features

- **Public Portfolio (`/`):**
  - **Header & Navigation:** Signature `<Mohd Zaid />` brand mark, smooth scroll-spy section links, persistent **Dark / Light theme** toggle (`data-theme` via `client/public/bootstrap.js` and `useTheme`), mobile navigation drawer, and scroll progress bar.
  - **Hero & Social Links:** Clean `"Hello, I'm"` greeting, gradient name display, role badge, concise full-stack summary, clickable social links (**GitHub, LinkedIn, Instagram, Threads, WhatsApp, and Email**), plus **Download Resume** served directly from Cloudinary.
  - **Things I Love & About:** Gradient icon cards, dual-frame portrait showcase, bio, stack highlights, and live **Stats Counter** cards.
  - **Skills & Tools:** 6-column responsive tech icon grids (**Skills** + **Tools**) with normalized duplicate filtering and high-contrast light/dark SVGs (`TechIcons.jsx` + `client/public/assets/images/`).
  - **Timelines (`Experience`, `Education`, `Certifications`):** Equal-height `Work Experience` and `Education` timeline cards paired with a compact 3-column translucent glass `Certifications` grid and external credential links.
  - **Selected Projects (`#work`):** Stack filter bar, 3-column frosted glass project cards with `Technologies Used`, **`Visit`** live deployment links, GitHub **`Code`** icon links, Cloudinary-optimized preview banners, and a minimal detail modal (pinned header/footer, non-overlapping close button, scrollable body, and clean heading/bullet parsing for README-synced entries such as **Food Ninja**, **NexaMart**, and **MockMate AI**).
  - **Testimonials (`#testimonials`):** Interactive 3-column speech-bubble carousel with keyboard/arrow navigation and verified GitHub/LinkedIn/Naukri profile badges.
  - **Contact (`#contact`):** Quick contact chips (Email, Phone, Location, and CMS-managed social profiles) and a honeypot-protected, rate-limited contact form saved directly to MongoDB.
- **Themed Admin CMS (`/admin` & `/admin/dashboard`):**
  - Matching ambient wave backdrop, frosted `.glass` panels/modals, custom themed dropdowns (`SelectDropdown`), full-width create/edit forms, 2-column browse grids for list sections, gradient actions, and dark/light toggle across **Overview**, grouped content tabs (**Profile & Bio**, **Projects & Skills**, **Testimonials**, **Career & Edu**, **Resume & Links**, **Site Settings** — `16` editable CMS types total), **Messages** (click-to-open reading pane), **Recovery Trash** (soft-delete, 1-click Undo/Restore, & explicit confirmation for permanent purge), **Account** (self-service name/email/password updates with automatic session revocation), and **`404`** / error views.
  - Power tools: memory-buffered image/resume **Cloudinary** uploads (`images/` & `resumes/`, magic-byte validation, zero server disk storage, safe detach/purge), universal profile auto-avatar lookup, live previews, drag-free ordering, duplicate, publish/draft toggle, search, save/delete confirmation modals, and unsaved-changes guard.
- **Email Signature Assets (`client/public/sig/`):** Bundled animated monogram (`zaid-logo.gif`), portrait (`zaid-portrait.gif`), verified badge, and social/contact micro-icons for email signatures.
- **Resilient Delivery:** `localStorage` cache (`SITE_CACHE_VERSION = 4`) + build-time snapshot (`client/scripts/snapshot.mjs` + bundled `client/public/site-snapshot.json`) + `<head>` bootstrap wake ping (`client/public/bootstrap.js`) + MongoDB `site_version` cache watermark (`server/utils/siteCache.js`) for instant first paint and immediate cross-server CMS propagation while Render wakes from cold starts.

## Tech Stack

- **Frontend:** React 18, React Router, Framer Motion, Lucide Icons, React Hot Toast, Axios, Vite
- **Backend:** Node.js, Express 5, MongoDB (`portfolio` database), Mongoose 9, JWT, bcrypt, Multer, Cloudinary, Zod, Helmet, Rate Limiter, Compression
- **Hosting:** Frontend on Vercel (`client/`), Backend on Render (`server/`)

## Project Structure

```text
portfolio/
├── .github/workflows/keep-warm.yml  # Scheduled Render keep-warm ping
├── .env.example                     # Root environment template
├── .gitignore
├── dev.mjs                          # Starts server + client together cleanly
├── package.json                     # Root scripts (dev, seed, build, preview, lint, start)
├── render.yaml                      # Render deployment config
├── client/                          # React + Vite frontend
│   ├── public/
│   │   ├── assets/                  # Fonts & light/dark tech images
│   │   ├── sig/                     # Animated email signature media & icons
│   │   ├── bootstrap.js
│   │   └── site-snapshot.json       # Build-time CMS snapshot
│   ├── resume/resume.tex            # LaTeX resume source
│   ├── scripts/snapshot.mjs         # Prebuild snapshot generator
│   └── src/
│       ├── components/              # admin/, common/ (ui.jsx, Img.jsx, Skeletons.jsx), icons/, public/
│       ├── pages/                   # HomePage.jsx, AdminPage.jsx
│       ├── services/                # apiClient.js, authSession.js
│       ├── utils/                   # contentTypes.js, hooks.js, site.js, url.js
│       ├── App.jsx
│       ├── CmsApp.jsx
│       ├── index.css
│       ├── main.jsx
│       └── styles.css
└── server/                          # Express 5 + Mongoose REST API (portfolio DB)
    ├── config/                      # cloudinary.js, cors.js, db.js, dns.js, env.js
    ├── controllers/                 # *Controller.js (auth, content, message, public, testimonial, trash, upload)
    ├── middleware/                  # authMiddleware.js, errorMiddleware.js, sanitizeMiddleware.js, validateMiddleware.js
    ├── models/                      # contentModel.js, deletedItemModel.js, messageModel.js, siteMetaModel.js, userModel.js
    ├── routes/                      # *Routes.js (/api/auth, /api/admin/content, /api/admin/messages, /api/admin/trash, /api/upload, /api/testimonials, /api/public)
    ├── scripts/ensure-indexes.js
    ├── utils/                       # apiError, asyncHandler, avatarExtractor, cloudinary, contentAssets, port, siteCache, token
    ├── validators/schemas.js
    ├── app.js
    ├── seed.js                      # Sole admin (zaidm1323@gmail.com) & CMS seeder
    └── server.js
```

## Setup

1. **Install dependencies** (root + client + server):
   ```bash
   npm run install:all
   ```
2. **Environment variables** — copy `.env.example` to `.env` in the repo root (or `server/.env`) and set your values:
   ```bash
   copy .env.example .env
   ```
   Fill in `MONGO_URI` (targeting the `portfolio` database), `JWT_SECRET`, and `CLOUDINARY_*`. Keep `VITE_API_URL` **unset** in local dev (Vite proxies `/api` to `localhost:5000`).
3. **Seed admin user & portfolio content:**
   ```bash
   npm run seed
   ```
4. **Run API + client together:**
   ```bash
   npm run dev
   ```

Local URLs printed on startup:
- **Frontend:** `http://localhost:5173`
- **API:** `http://localhost:5000/api`
- **Admin Login:** `http://localhost:5173/admin`

> **Auto-port resolution:** Backend prefers `5000` and frontend prefers `5173`; if busy, both step cleanly to the next open port while Vite `/api` proxying keeps requests aligned.

### Admin login

After `npm run seed`, open **`/admin`** (`http://localhost:5173/admin`) and sign in with the sole seeded administrator account (`zaidm1323@gmail.com`; re-seeding preserves the existing admin account unless `--reset-admin` is passed, and public registration is disabled).

> Update your name, email, or password anytime from **Account** in the dashboard sidebar (minimum 8 characters; password change and logout immediately revoke older JWT sessions). Never commit production `.env` secrets.

## Scripts

```bash
npm run dev          # run Express API + Vite client concurrently
npm run dev:client   # run Vite dev server only
npm run dev:server   # run Express API only
npm run seed         # create admin (keeps existing password) & reset CMS content from server/seed.js
npm run build        # refresh site snapshot & build client/dist
npm run preview      # preview client production build
npm run lint         # run ESLint on client/src
npm start            # start production server
```

**Production index bootstrap** (run once against a fresh production database):
```bash
cd server && NODE_ENV=production node src/scripts/ensure-indexes.js
```

## Content Model (Hybrid Collections)

- **Dedicated list collections:** `projects`, `skills`, `stats`, `socialLinks`
- **Shared `content` collection (by `type`):** `hero`, `about`, `contactInfo`, `resume`, `seo`, `siteText`, `siteSetting`, `certificate`, `service`, `testimonial`, `experience`, `education` (plus legacy `blog` schema)

Managed via `server/models/contentModel.js` (`modelForType`, `scopeForType`, `findAcrossModels`).

## Theming & Design Tokens

Theme variables and base primitives live in `client/src/index.css` (`:root` dark default and `:root[data-theme='light']`), paired with semantic component and `.skeleton` styles in `client/src/styles.css`:
- **Palette:** `#415de6` (primary indigo), `#e64157` (secondary coral), `#12c2e9` (tertiary cyan), `#850dd5` (accent purple), paired with `dark-bg.webp` / `light-bg.webp` wave backgrounds, `--drawer-bg` / `--drawer-border` drawer tokens, and `.glass` blur surfaces.
- **Typography:** `Rubik` (UI/body), `Inter` (body fallback), `Dancing Script` (section headings), `Agustina` (signature brand mark), and `JetBrains Mono` (meta/badges).

## Cloudinary Uploads

All portfolio images and resumes are streamed from memory (`multer.memoryStorage()`) directly to Cloudinary — zero files are stored on server disk:
- **Images (`<folder>/images`):** `JPG`, `PNG`, `WEBP`, `GIF` (up to `8 MB`), optimized with `quality: "auto"` & `fetch_format: "auto"` (`SVG` uploads blocked).
- **Resumes (`<folder>/resumes`):** `PDF`, `DOC`, `DOCX` (up to `10 MB`) uploaded with `resource_type: "raw"` and `access_mode: "public"`.
- Replaced or deleted CMS items automatically purge the old asset from Cloudinary via stored `media` metadata (`url`, `publicId`, `resourceType`).

Configure in `.env`:
```env
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=portfolio-cms
```
If omitted, `POST /api/upload` returns `503` while the rest of the app stays functional. For PDFs, ensure **Allow delivery of PDF and ZIP files** is enabled in Cloudinary Console → Settings → Security.

## Deployment (Render + Vercel)

- **Backend → Render (`render.yaml`):**
  - Build: `npm install --prefix server` · Start: `npm start` · Health check: `/api/health`
  - Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **Frontend → Vercel (`client/vercel.json`):**
  - Root Directory: `client/` · Build: `npm run build` · Output: `dist`
  - Ships strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` response headers.
  - Env var: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

### Build-time Snapshot

```bash
cd client && node scripts/snapshot.mjs         # refreshes client/public/site-snapshot.json
```
