# Mohd Zaid — Full-Stack MERN Portfolio & CMS

Modern full-stack developer portfolio powered by a custom MERN CMS (`React + Vite + Express + MongoDB`), designed with a frosted-glass wave aesthetic across dark and light modes. Manage content, project links, resume uploads, and contact enquiries directly from the protected Admin Dashboard without editing source code.

- **Live Portfolio:** [zaid-pro.vercel.app](https://zaid-pro.vercel.app)
- **GitHub:** [github.com/zaid154](https://github.com/zaid154)
- **LinkedIn:** [linkedin.com/in/mohd-zaid-794090231](https://www.linkedin.com/in/mohd-zaid-794090231/)
- **Instagram:** [instagram.com/zaidsiddiqui299](https://www.instagram.com/zaidsiddiqui299/)
- **Email:** [zaidm1323@gmail.com](mailto:zaidm1323@gmail.com)

> **Developer reference:** endpoints, models, and components are documented in **[FUNCTIONS.md](FUNCTIONS.md)**.

## Highlights & Features

- **Public Portfolio (`/`):**
  - **Header & Navigation:** Signature `<Mohd Zaid />` brand mark, smooth section links, persistent **Dark / Light theme** toggle, clear **`Login`** pill button (and mobile drawer), and scroll progress bar.
  - **Hero & Social Links:** Clean `"Hello, I'm"` greeting, gradient name display, role badge, concise full-stack summary, clickable **GitHub, LinkedIn, Instagram, and Email** links, plus **Download Resume** (`/resume.pdf`).
  - **Things I Love & About:** Gradient icon cards, dual-frame portrait showcase, bio, and stack highlights.
  - **Skills & Tools:** 6-column responsive tech icon grids (`Tech Stack I Know` + `Software Tools I Use`) with normalized duplicate filtering and high-contrast light/dark SVGs.
  - **Timelines (`Experience`, `Education`, `Certifications`):** Equal-height `Work Experience` and `Education` timeline cards paired with a compact 3-column translucent glass `Certifications` grid and external credential links.
  - **Selected Projects (`#work`):** Stack filter bar, 3-column frosted glass project cards with `Technologies Used`, **`Visit`** live deployment links, GitHub **`Code`** icon links, 2:1 preview banners, and detail modal popups.
  - **Contact (`#contact`):** Quick pills (Email, Phone, Location, GitHub, LinkedIn, Instagram) and rate-limited contact form saved directly to MongoDB.
- **Themed Admin CMS (`/admin` & `/admin/dashboard`):**
  - Matching ambient wave backdrop, frosted `.glass` panels/modals, gradient actions, and dark/light toggle across **Login**, **Overview**, **Content** (`17` content types), **Messages** (click-to-open reading pane), **Account** (self-service name/email/password updates), and **`404`** / error views.
  - Power tools: image/PDF **Cloudinary** uploads, live previews, drag-free ordering, duplicate, publish/draft toggle, search, delete confirmation dialog, and unsaved-changes guard.
- **Resilient Delivery:** `localStorage` cache + build-time snapshot (`client/scripts/snapshot.mjs`) ensures instant first paint while Render wakes from cold starts.

## Tech Stack

- **Frontend:** React, React Router, Framer Motion, Lucide Icons, React Hot Toast, Axios, Vite (`6.x`)
- **Backend:** Node.js, Express 5, MongoDB, Mongoose 9, JWT, bcrypt, Multer, Cloudinary, Zod, Helmet, Rate Limiter, Compression
- **Hosting:** Frontend on Vercel (`client/`), Backend on Render (`server/`)

## Setup

1. **Install dependencies** (root + client + server):
   ```bash
   npm run install:all
   ```
2. **Environment variables** — copy `.env.example` to `.env` in the repo root and set your values:
   ```bash
   copy .env.example .env
   ```
   Fill in `MONGO_URI`, `JWT_SECRET`, `ADMIN_*`, and `CLOUDINARY_*`. Keep `VITE_API_URL` **unset** in local dev (Vite proxies `/api` to `localhost:5000`).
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

After `npm run seed`, open **`/admin`** (`http://localhost:5173/admin`) and sign in with the credentials configured in your `.env`:

| Field | Value |
|---|---|
| **Email** | `zaidm1323@gmail.com` (`ADMIN_EMAIL` in `.env`) |
| **Password** | Set via `ADMIN_PASSWORD` in `.env` (fallback `ChangeMe123!` if configured locally) |

> Update your name, email, or password anytime from **Account** in the dashboard sidebar (minimum 8 characters; never commit production `.env` secrets).

## Scripts

```bash
npm run dev          # run Express API + Vite client concurrently
npm run dev:client   # run Vite dev server only
npm run dev:server   # run Express API only
npm run seed         # idempotently seed admin user + CMS content
npm run build        # refresh site snapshot & build client/dist
npm run preview      # preview client production build
npm run lint         # run ESLint on client/src
npm start            # start production server
```

**One-off migrations** (from `server/`):
```bash
node src/scripts/migrate-split-content.js       # split legacy collection into per-type collections
node src/scripts/merge-singletons.js            # merge singletons into shared content collection
node src/scripts/migrate-media-to-cloudinary.js # migrate local /images & /resume.pdf to Cloudinary
```

## Content Model (Hybrid Collections)

- **Dedicated list collections:** `projects`, `skills`, `stats`, `socialLinks`
- **Shared `content` collection (by `type`):** `hero`, `about`, `contactInfo`, `resume`, `seo`, `siteText`, `siteSetting`, `blog`, `certificate`, `service`, `testimonial`, `experience`, `education`

Managed via `server/src/models/contentModels.js` (`modelForType`, `scopeForType`, `findAcrossModels`).

## Theming & Design Tokens

Theme variables live in `client/src/index.css` (`:root` dark default and `:root[data-theme='light']`):
- **Palette:** `#415de6` (primary indigo), `#e64157` (secondary coral), `#12c2e9` (tertiary cyan), `#850dd5` (accent purple), paired with `dark-bg.webp` / `light-bg.webp` wave backgrounds and `.glass` blur surfaces.
- **Typography:** `Rubik` (UI/body), `Dancing Script` (section headings), `Agustina` (signature brand mark), and `JetBrains Mono` (meta/badges).

## Cloudinary Uploads

Configure in `.env`:
```env
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=portfolio-cms
```
If omitted, `POST /api/upload` returns `503` while the rest of the app stays functional. For PDFs, enable **Allow delivery of PDF and ZIP files** in Cloudinary Console → Settings → Security.

## Deployment (Render + Vercel)

- **Backend → Render (`render.yaml`):**
  - Build: `npm install --prefix server` · Start: `npm start` · Health check: `/api/health`
  - Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **Frontend → Vercel (`client/vercel.json`):**
  - Root Directory: `client/` · Build: `npm run build` · Output: `dist`
  - Env var: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

### Build-time Snapshot & Image Optimizer

```bash
cd client && node scripts/snapshot.mjs         # refreshes client/public/site-snapshot.json
node client/scripts/optimize-images.mjs         # optimizes assets in client/public/images/
```

---

See **[FUNCTIONS.md](FUNCTIONS.md)** for full API/component documentation and **[SUGGESTIONS.md](SUGGESTIONS.md)** for optional enhancements.
