# Repository Guidelines

## Product & Stack
- Secret Santa web app for creating groups and running fair gift assignments. Next.js 16 App Router with React 19, Tailwind v4 utilities, Drizzle ORM on Vercel Postgres, and NextAuth credentials for sign-in.
- Auth flows are localized in Spanish; keep tone consistent across new UI.
- Default to server components; only add `"use client"` when interactivity (forms, state, hooks) is required.
 - Root route redirects: `/` → dashboard if authenticated, otherwise `/signin`. Signin/register redirect authenticated users to `/dashboard`.

## Project Structure
- `app/layout.tsx` sets Geist fonts/metadata and wraps pages with `Providers` (SessionProvider).
- `app/page.tsx` only redirects based on auth. `app/signin/page.tsx` and `app/register/page.tsx` render the credentials UI with the holiday gradient theme defined in `globals.css`.
- API routes: `api/auth/[...nextauth]/route.ts` binds `authOptions`; `api/register/route.ts` handles account creation via bcrypt hashing and returns proper errors (400 missing fields, 409 duplicates). Group lifecycle routes under `api/groups` use helpers in `lib/groups` and `lib/draw` with structured errors.
- `providers.tsx` exposes SessionProvider; keep it lightweight.
- `db/`: `schema.ts` defines `users`, `groups`, `group_members`, `assignments` with indexes; `index.ts` wires Drizzle to Vercel Postgres loading env from `.env.local` then `env.local`; `drizzle.config.ts` configures migrations.
- `public/` holds static assets (e.g., `banner.png`, icons). Root configs: `tsconfig.json` (`@/*` alias), `eslint.config.mjs`, Tailwind/PostCSS, `pnpm-lock.yaml`.

## Environment
- Primary secrets live in `.env.local` (gitignored); optional `env.local` provides fallbacks. Required: `POSTGRES_URL` for Drizzle/Vercel Postgres. Recommended: `NEXTAUTH_SECRET` (prod) and `NEXTAUTH_URL` for deployments.
- Do not commit real secrets. If examples are needed, add `env.example` with placeholders only and rotate any accidentally shared keys.

## Styling & UX
- Use Tailwind v4 utilities in JSX; rely on theme tokens in `app/globals.css` (holiday palette, shadows, surface colors). Avoid inline styles unless unavoidable for gradients or masks.
- Keep copy and visual direction aligned with the existing festive cards/gradients on auth pages; maintain 2-space indentation and logical import grouping (React/Next → third-party → local).

## Authentication & Data
- `lib/auth.ts` hosts `authOptions` with Credentials provider validating `users` via Drizzle and `bcryptjs`; JWT session strategy extends tokens with `id`/`name`. Types are augmented in `next-auth.d.ts`.
- Sign-in flow must preserve `signIn("credentials")` usage and `callbackUrl` handling. Register flow posts to `/api/register`, then signs the user in; keep redirect behavior intact.
- Groups/draw: use `lib/groups` for create/join (idempotent join, join-code generation, pre-draw checks) and `lib/draw` for owner-only fair assignments + `drawnAt` updates. Dashboard data is aggregated via `lib/dashboard` to show member counts and each user’s receiver only.

## Database
- Core tables: `users`, `groups`, `group_members`, `assignments` with relational indexes. Evolve schema via Drizzle migrations in `migrations/`; ensure `POSTGRES_URL` is set before running Drizzle or `drizzle-kit`.

## Build, Test, and Development Commands
- `pnpm dev` (localhost:3000), `pnpm build` (includes TypeScript checks), `pnpm start` (serve build), `pnpm lint` (Next core web vitals).
- Tests: Vitest with jest-dom + Testing Library (`pnpm test`). Unit coverage for auth, groups, draw mechanics, dashboard aggregation, routing guards, and dashboard UI states. Colocate feature tests as `*.test.ts[x]`.

## Commit & Pull Request Guidelines
- Commits: concise, present-tense imperatives (e.g., `Add landing hero`, `Fix lint errors`). Keep scope small.
- PRs: short summary, screenshots for UI changes, and manual test notes (commands run, browsers checked). Link issues and note follow-ups.

## Security & Deployment
- Never commit `.env*` or credentials. Before deploying, confirm `pnpm build` passes and scan diffs for secrets or debug code. Deploy to Vercel using configured env vars for NextAuth and Postgres.
