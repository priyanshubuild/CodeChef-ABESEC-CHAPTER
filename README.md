# CodeChef ABESEC Chapter

Official web platform for **CodeChef ABESEC** — the student programming chapter at ABES Engineering College, Ghaziabad. Built for fast mobile and desktop browsing with an interactive 3D-rendered laptop scroll sequence, tactile particle typography, editorial event archives, and a member/admin registration portal.

---

## Features & Routes

| Route | View | Notes |
| --- | --- | --- |
| `/` | Home | 318-frame WebP MacBook scroll sequence, interactive copper/gold `ParticleMotto`, featured events, team & achievements previews |
| `/events` | Events Archive | Full chapter archive with quick-preview modal & lightbox viewer |
| `/events/:slug` | Event Story Pages | Narrative & photography galleries for `codeclash-2024`, `rust-ed`, `once-upon-a-crime`, `t-error-3`, `byond-code`, and `head-node` |
| `/team` | Team & Alumni | Current chapter roster and 2020–2025 cohorts |
| `/achievements` | Achievements | Member milestones across fellowships, exams, and engineering roles |
| `/contact` | Contact | Direct chapter channels and contact form (`/api/contact`) |
| `/login`, `/register` | Member Auth | `@abes.ac.in` account access backed by `backend/` |
| `/event-registration/:eventId` | Event Registration | Protected team/solo registration & UPI receipt upload |
| `/admin` | Admin Dashboard | Protected stats, user, event, and registration management |
| `*` | Not Found | Editorial 404 fallback inside `MainLayout` |

---

## Tech Stack

- **Frontend**: React 19, Vite 7, React Router v7, Tailwind CSS v4, Framer Motion, Lenis, Tabler Icons, Axios, React Hot Toast
- **Canvas & Performance**:
  - `SequenceHero`: Progressive 318-frame WebP loader (`960px` mobile / `1440px` desktop) rendered onto a high-DPI `<canvas>` via `createImageBitmap`
  - `ParticleMotto`: Pre-baked sprite `<canvas>` with damped spring physics for hover, wheel, keyboard, and touch scatter
  - `Polish.css`: GPU-only `transform: translate3d` background grid, mobile tap feedback, and `1fr`/2-column responsive layouts
- **Backend Services** (`backend/` & `server/`): Node.js / Express + PostgreSQL (Prisma) + Cloudinary (`backend/`) and SMTP contact service (`server/`)

---

## Repository Layout

```text
├── public/                 # Static posters, portraits, event photos, robots.txt, macbook sequences
├── src/
│   ├── components/         # ChapterNav, SequenceHero, ParticleMotto, EventShowcase, EventStoryPage, PhotoViewer, Footer, SeoMeta
│   ├── config/             # API_URL & CONTACT_URL resolution
│   ├── data/               # Chapter roster, achievements, and event story metadata
│   ├── hooks/              # useLenis (desktop smooth wheel), useReveal (intersection reveal)
│   ├── layouts/            # MainLayout shell
│   ├── pages/              # Route views + NotFoundPage + Auth/Admin portals
│   └── styles/             # Layered CSS tokens & editorial themes (index, Cinematic, ShowcasePages, LiquidGlass, Polish)
├── backend/                # Express + Prisma API (auth, events, registrations, admin)
├── server/                 # Express SMTP contact API
├── compose.yaml            # Docker Compose setup for backend & contact server
└── vercel.json             # Vercel multi-service config (app, backend, server) & SPA rewrites
```

---

## Local Development

```bash
# Install root frontend dependencies
npm install

# Start Vite dev server (APIs default to http://localhost:5000/api and http://localhost:3002/api/contact)
npm run dev
```

### Quality & Production Preview

```bash
npm run lint      # ESLint across src/
npm run build     # Outputs production bundle to dist/
npm run preview   # Serves dist/ locally
```

---

## Deployment

### 1. Vercel Multi-Service Deployment

[`vercel.json`](vercel.json) defines three Vercel services under a single deployment:

- `app` (`.`, Vite) — serves the frontend and rewrites nested client routes (`/(.*)`) to `/index.html`
- `backend` (`backend/`, Express) — handles `/api/(.*)` (auth, events, registrations, admin)
- `server` (`server/`, Express) — handles `/api/contact`

Configure the required environment variables in **Vercel Project Settings -> Environment Variables** before deploying (see [`.env.example`](.env.example), `backend/.env.example`, and `server/.env.example`).

### 2. Self-Hosted Docker Backend (Optional)

If hosting `backend/` and `server/` separately with Docker Compose instead of Vercel Services:

1. Create `backend/.env` and `server/.env` from `backend/.env.example` and `server/.env.example` (never commit real `.env` files).
2. Run from the repository root:
   ```bash
   docker compose up --build -d
   ```
3. Verify `/health` on `backend` (which runs `prisma migrate deploy` on boot) and `/api/health` on `server`, and point `VITE_BACKEND_API_URL` and `VITE_CONTACT_API_URL` to those HTTPS URLs.

---

## Contributing & License

Contributions via issues and pull requests are welcome. Licensed under the **MIT License**.
