<h1><img src="public/vert.ico" alt="Vert San icon" width="32" /> Vert San - Portfolio</h1>

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://vertsan.netlify.app)
[![Netlify Status](https://img.shields.io/badge/deployed%20on-Netlify-blue)](https://vertsan.netlify.app)
[![Built with TanStack Start](https://img.shields.io/badge/built%20with-TanStack%20Start-orange)](https://tanstack.com/start)

A modern, full-stack personal portfolio showcasing projects, experience, education, certifications, and testimonials. Built with performance, accessibility, and developer experience in mind.

## 🚀 Live Demo

**[https://vertsan.netlify.app](https://vertsan.netlify.app)**

## ✨ Features

- **Interactive Hero Section** - Immersive 3D/animated background with smooth animations
- **Project Showcase** - Dynamic project portfolio with detailed project pages, tags, and external links (live demo, GitHub, app downloads)
- **Experience Timeline** - Professional work history with detailed role descriptions
- **Education & Certifications** - Academic background and professional certifications
- **Testimonials** - OAuth-authenticated testimonial system with GitHub/Discord providers
- **Admin Dashboard** - Protected admin panel for managing portfolio content (jobs, projects, education, certificates, technologies)
- **Service Catalog & Project Requests** - Database-backed offerings, service categories, and an accessible project inquiry flow with unique references
- **Inquiry Workspace** - Admin-only inquiry triage, project brief review, contact links, and status tracking
- **AI Resume Assistant** - Interactive chatbot powered by TanStack AI to answer questions about the resume
- **Live Presence** - Discord presence integration via Lanyard API
- **Theme System** - Dark/light/auto theme with SSR-safe hydration
- **Responsive Design** - Fully responsive across desktop, tablet, and mobile
- **Performance Optimized** - Code splitting, lazy loading, optimized assets, and aggressive caching
- **3D Visual Effects** - Custom Three.js components (Strands, DotGrid, etc.)

## 🏗️ Architecture

This portfolio is built with **TanStack Start**, a full-stack React meta-framework. It follows a type-safe, server-first architecture with file-based routing.

### Tech Stack

| Category | Technologies |
|---|---|
| **Framework** | [TanStack Start](https://tanstack.com/start), [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (via registry), [Lucide React](https://lucide.dev/), [Motion](https://motion.dev/) |
| **3D Graphics** | [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/), [React Three Drei](https://github.com/pmndrs/drei), [React Three Rapier](https://github.com/pmndrs/react-three-rapier), [Meshline](https://github.com/pmndrs/meshline) |
| **Routing** | [TanStack Router](https://tanstack.com/router) (file-based, type-safe) |
| **Database** | [PostgreSQL](https://www.postgresql.org/) (Neon), [Drizzle ORM](https://orm.drizzle.team/) |
| **Authentication** | OAuth (GitHub, Discord) with custom session tokens |
| **AI Integration** | [TanStack AI](https://tanstack.com/ai) (supports OpenAI, Anthropic, Gemini, Ollama) |
| **Data Fetching** | TanStack Router SSR + custom services/repositories |
| **Build Tool** | [Vite](https://vitejs.dev/) |
| **Deployment** | [Netlify](https://www.netlify.com/) |
| **Linting/Formatting** | [Biome](https://biomejs.dev/) |
| **Testing** | [Vitest](https://vitest.dev/), [React Testing Library](https://testing-library.com/react) |

### Directory Structure

```text
vertsan/
├── public/              # Static assets (images, videos, resume, fonts, etc.)
├── src/
│   ├── components/      # React components
│   │   ├── admin/       # Admin dashboard components
│   │   ├── sections/    # Page section components (Hero, WhatICanDo, Testimonials, etc.)
│   │   ├── ui/          # shadcn/ui components
│   │   └── Lanyard/     # Discord presence components
│   ├── db/              # Database schema, client, and migrations
│   │   └── schema.ts    # Drizzle ORM schema definitions
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility functions, helpers, and configurations
│   ├── registry/        # shadcn/ui component registry
│   ├── repositories/    # Data access layer (abstraction over services)
│   ├── routes/          # TanStack Router file-based routes
│   │   ├── __root.tsx   # Root layout with meta tags, theme, devtools
│   │   ├── index.tsx    # Home page
│   │   ├── projects.*   # Projects routes (list + detail)
│   │   ├── admin.*      # Protected admin routes
│   │   ├── api.*        # API route handlers (server functions)
│   │   └── *.tsx        # Other pages
│   ├── services/        # Business logic layer
│   ├── styles.css       # Global styles (Tailwind v4)
│   ├── router.tsx       # Router configuration
│   └── routeTree.gen.ts # Auto-generated route tree
├── drizzle/             # Drizzle migrations
├── netlify.toml         # Netlify config
├── package.json         # Dependencies and scripts
├── vite.config.ts       # Vite configuration
└── biome.json           # Biome config
```

### Data Flow

1. **Server Routes** (`src/routes/api.*`) handle API requests using TanStack Start's server handlers
2. **Services** (`src/services/*.service.ts`) contain business logic and validation
3. **Repositories** (`src/repositories/*.ts`) provide a clean data access abstraction
4. **Database** - Drizzle ORM queries PostgreSQL (Neon DB)
5. **Frontend** - TanStack Router with SSR fetches data on the server when possible, falling back to client-side fetching

### Key Features Implementation

- **Theme Management** - SSR-safe theme initialization via inline script in root layout, persisted in localStorage with light/dark/auto modes
- **Admin Auth** - Password-based login with cookie-based sessions; OAuth flow for testimonials
- **Testimonials** - GitHub/Discord OAuth integration to allow visitors to leave authenticated testimonials
- **Presence** - Real-time Discord status via [Lanyard API](https://api.lanyard.rest/)
- **Caching** - In-memory cache in public API routes (60s TTL) with appropriate HTTP cache headers
- **Code Splitting** - Lazy-loaded route sections for optimal bundle size
- **3D Effects** - Custom components with Three.js, optimized with proper cleanup and reduced motion support

## 🛠️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- [pnpm](https://pnpm.io/) (v11+)
- PostgreSQL database (e.g., [Neon](https://neon.tech/))

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/vertsan/vertsan.git
   cd vertsan
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env` and fill in the values:

   ```bash
   cp .env.example .env
   ```

   See [`.env.example`](.env.example) for the full list. Required variables:
   `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SECRET`, `BASE_URL`, and the OAuth
   client credentials you intend to use (`GOOGLE_*`, `GITHUB_*`).

   For production, configure the same variables in the Netlify UI
   (Site configuration → Environment variables), or import the local file:

   ```bash
   netlify env:import .env
   ```

4. **Set up the database**

   ```bash
   pnpm db:generate
   pnpm db:migrate
   # or pnpm db:push
   ```

   The service platform migration is additive: it creates service categories, service offerings, package records, and project inquiries, then seeds the initial editable catalog. Existing portfolio tables are not recreated. Configure `DATABASE_URL_UNPOOLED` for Drizzle migrations when available; `DATABASE_URL` remains the pooled runtime connection. Review generated SQL and test it on a non-production branch before applying it to production.

5. **Start the development server**

   ```bash
   pnpm dev
   ```

   App available at [http://localhost:3000](http://localhost:3000).

## 📜 Available Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview production build |
| `pnpm test` | Run tests |
| `pnpm lint` | Lint code |
| `pnpm format` | Format code |
| `pnpm check` | Lint + format |
| `pnpm db:generate` | Generate migrations |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:push` | Push schema |
| `pnpm seed` | Seed database |

## 🚢 Deployment

Configured for Netlify with `netlify.toml` (build: `vite build`, publish: `dist/client`). Set environment variables in the Netlify dashboard and deploy on push to `main`.

### Service request foundation

- Public catalog: `/services` (loaded from `service_categories`, `services`, and `service_packages`)
- Project request form: `/request-project`
- Admin management: `/admin/services` and `/admin/inquiries`
- Public inquiry API: `POST /api/inquiries` (Zod validation, honeypot, per-IP in-memory rate limit)
- Admin inquiry APIs: authenticated `GET`/`PATCH /api/inquiries`; catalog mutations require the signed admin cookie.
- Inquiry reference format: `VS-YYYY-XXXXXXXX`; retain the reference for follow-up.

Set a strong, unique `ADMIN_SECRET` and `ADMIN_PASSWORD` in production. There is no default admin password or default session signing secret; admin APIs fail closed without the secret. The one-time registration endpoint also requires a private `ADMIN_SETUP_TOKEN`.

### Current delivery boundaries

The implemented slice stores inquiries and allows admin follow-up/status tracking. Transactional email delivery is not configured yet (no email provider recommendation was available in this environment). Secure document uploads, client accounts/portal, quotation and PDF generation, invoicing, payment-provider callbacks, audit/activity logs, and automated database backup procedures still need their dedicated integrations before accepting a complete client lifecycle in production. Do not collect payment details in the app; payment confirmation requires verified provider webhooks or manual reconciliation.

## 🔐 Admin Panel

Admin dashboard at `/admin` for managing projects, jobs, education, certificates, and technologies.

## 🧪 Testing

```bash
pnpm test
pnpm build
```

Inquiry payload validation has focused unit coverage. Before production rollout, run the additive migration against a staging/preview database, verify a public inquiry can be created and reviewed by an admin account, and configure transactional email, secure file storage, backups, and error monitoring.

## 📬 Contact

- **Website**: [https://vertsan.netlify.app](https://vertsan.netlify.app)
- **Email**: [itsanvert@gmail.com](mailto:itsanvert@gmail.com)
- **LinkedIn**: [https://linkedin.com/in/vertsan](https://linkedin.com/in/vertsan)
- **GitHub**: [https://github.com/vertsan](https://github.com/vertsan)

---

Built by Vert San