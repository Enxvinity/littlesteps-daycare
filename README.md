# LittleSteps — Daycare Website & Family Portal

LittleSteps is a full-stack web application for a startup licensed daycare in Calgary, Alberta
(about 30 children and 5 staff). It combines a public website for prospective families with a
role-based portal for enrolled parents, educators, and the owner.

Built by **Team BrightBytes** for CPRG 306-B (Web Development 2), Southern Alberta Institute of Technology.

## Features

| Area | Who | What |
|---|---|---|
| Public website | Everyone | Home, Programs & Fees (live availability), About & Staff, Contact & FAQ, online application / waitlist |
| Sign-up & sign-in | Invited users | Invite-only sign-up at `/activate`, sign-in at `/login`, role-based redirects |
| Owner dashboard (`/admin`) | Owner | Overview, application review, waitlist manager, accounts & parent–child links, programs/fees/FAQ/contact editing, contact inbox |
| Staff portal (`/staff`) | Owner, educators | Tap-to-check-in attendance board, daily reports, announcements, absence notices |
| Parent portal (`/portal`) | Parents | Daily reports for their own children, attendance history, announcements, absence / early-pickup notices |

## Tech stack

- **Next.js 16 (App Router) + TypeScript**, React components and hooks, Node.js
- **Tailwind CSS v4**, responsive from phones to desktops
- **REST API** with Next.js Route Handlers under `src/app/api` (GET, POST, PUT, PATCH, DELETE)
- **Supabase PostgreSQL** with Row-Level Security, and **Supabase Auth** for sign-up and sign-in
- **Zod** request validation

## Architecture (three tiers)

1. **Presentation** — React pages and components (`src/app`, `src/components`).
2. **Application** — Next.js API routes (`src/app/api`), the request proxy that guards pages by role (`src/proxy.ts`, Next.js 16's name for middleware), and shared server logic (`src/lib`).
3. **Data** — Supabase PostgreSQL (`supabase/migrations`), with RLS policies and transactional SQL functions.

Access is checked in three layers: the request proxy redirects by role, each server layout and API route
verifies the role again, and PostgreSQL Row-Level Security enforces it on every row.

## Handling many users at once

- Every request creates its own Supabase client — no shared state between users.
- Independent queries run concurrently with `Promise.all`.
- Multi-step operations (applying, approving, waitlist reordering) run inside single PostgreSQL
  functions that lock the affected rows, so simultaneous requests cannot produce duplicate or missing
  waitlist positions.
- Check-in/check-out use upserts on a unique (child, date) key, so two tablets tapping the same child is harmless.
- Public pages are cached and refreshed at most once a minute.

## Getting started

Requirements: Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local     # then paste the service-role key (see the comments in the file)
npm run dev                    # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Owner | owner@owner.com | owner123 |
| Staff | staff@staff.com | staff123 |
| Parent | parent@parent.com | parent123 |

## Database

SQL lives in `supabase/`:

- `migrations/` — schema, RLS policies, functions/triggers, availability function (run in order)
- `seed/01_base_seed.sql` — programs, FAQs, settings, demo accounts, 7 children, sample history
- `seed/02_track_b_demo_seed.sql` — larger demo data set (30 children, 5 staff, 2 weeks of attendance and reports)

## Project structure

```
src/
  app/
    (public)/        public website pages
    (auth)/          /login and /activate
    admin/           owner dashboard
    staff/           staff portal
    portal/          parent portal
    api/             REST API route handlers
  components/        UI building blocks and layouts
  content/           static page content (staff profiles)
  contracts/         request/response contracts for the public and parent APIs
  hooks/             custom React hooks
  lib/               Supabase clients, auth, API helpers, validation, formatting
  types/             shared TypeScript types
supabase/            SQL migrations and seed scripts
docs/                API integration checklist
```

## Team

| Member | Main responsibilities |
|---|---|
| Hardy Ahuja | Supabase Auth and role-based access, database schema/RLS/functions, REST API architecture, owner dashboard, staff portal |
| Micah Grace Ramos | Public website (Home, Programs & Fees, About & Staff, Contact & FAQ, Enroll), online enrollment and contact APIs, updated architecture diagram |
| Millie Julianne Padua | Parent portal (daily reports, attendance, announcements, absence notices), parent APIs, demo data seed, API integration checklist, team contribution document |
