# Repository Guidelines

## General purpose
- Secret Santa application for managing gift exchanges among friends and family. Deploys on Vercel, uses Vercel Postgres with Drizzle ORM, and relies on NextAuth credentials for sign-in.

## Project Structure & Module Organization
- `app/`: Next.js App Router entry point. `page.tsx` holds the landing screen, `layout.tsx` sets fonts/metadata, and `globals.css` defines Tailwind v4 inline theme tokens. `providers.tsx` wraps the app with `SessionProvider`; `api/auth/[...nextauth]/route.ts` exposes NextAuth; `signin/page.tsx` contains the credentials form. Favor server components by default; add `"use client"` only when interactivity is required.
- `db/`: Drizzle schema (`schema.ts`) and Vercel Postgres client setup (`index.ts`). `drizzle.config.ts` loads env vars and configures migrations; `migrations/` stores generated SQL.
- `public/`: Static assets served at the root URL (e.g., `public/next.svg` → `/next.svg`).
- Root config: `tsconfig.json` (strict TypeScript, `@/*` alias to project root), `eslint.config.mjs` (Next core web vitals rules), Tailwind/PostCSS configs, and lockfile `pnpm-lock.yaml`.

## Environment
- Keep secrets in `.env.local` (gitignored); optional `env.local` can provide fallback values. Required: `POSTGRES_URL` for Drizzle/Vercel Postgres. Recommended: `NEXTAUTH_SECRET` (production) and `NEXTAUTH_URL` for deployments. Env loading checks `.env.local` first, then `env.local`.

## Build, Test, and Development Commands
- `pnpm dev`: Run the local dev server at `http://localhost:3000`.
- `pnpm build`: Production build; also runs TypeScript checks.
- `pnpm start`: Serve the production build locally.
- `pnpm lint`: ESLint with Next.js core-web-vitals rules.
- (Use `npm`/`yarn` equivalents if pnpm is unavailable, but pnpm is preferred because the lockfile is present.)

## Coding Style & Naming Conventions
- TypeScript + React 19 with Next 16 App Router; keep components functional and typed. Use the `@/*` alias for absolute imports.
- Styling: Tailwind CSS v4 utilities in JSX; avoid inline styles unless necessary. Leverage theme tokens defined in `globals.css`.
- Formatting: follow ESLint output; 2-space indentation; keep imports ordered logically (React/Next, third-party, then local).
- Naming: PascalCase for components, camelCase for variables/functions, kebab-case for files (except React components when colocated).

## Authentication & Data
- NextAuth credentials provider lives in `lib/auth.ts` and checks `users` via Drizzle with bcrypt hashes; session strategy is JWT. Update `authOptions` when adding providers or user fields.
- Credentials UI is in `app/signin/page.tsx`; keep `signIn("credentials")` and preserve `callbackUrl` handling.

## Database
- Core tables: `users`, `groups`, `group_members`, and `assignments` with relational indexes. Use Drizzle migrations (stored in `migrations/`) to evolve schema; set `POSTGRES_URL` before running Drizzle or drizzle-kit commands.

## Testing Guidelines
- No test runner is bundled yet. Minimum gate is `pnpm lint` and `pnpm build` before opening a PR.
- When adding tests, colocate by feature (e.g., `app/(feature)/__tests__/component.test.tsx`) and name files `*.test.ts[x]`.

## Commit & Pull Request Guidelines
- Commits: concise, present-tense imperatives (e.g., `Add landing hero`, `Fix lint errors`). Keep scope small and focused.
- PRs: include a short summary, screenshots for UI changes, and manual test notes (commands run, browsers checked). Link issues when available and call out any follow-up work.

## Security & Configuration Tips
- Do not commit `.env*` or credential files. Prefer environment variables for any service keys.
- Before deploying, verify `pnpm build` passes and scan diffs for leaked secrets or accidental debug code.
