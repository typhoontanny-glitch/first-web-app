# First Web App

A small full-stack notes app used as the first end-to-end project of my web development setup: **Next.js 16** (App Router, Cache Components) + **Tailwind CSS 4** + **shadcn/ui** + **Supabase** (Postgres, Auth, Row Level Security), deployed on **Vercel**.

Live: https://first-web-app-seven-pi.vercel.app

## What it does

- Email + password sign up and sign in (Supabase Auth via `@supabase/ssr` cookies)
- Every signed-in user can create, edit and delete their own notes
- `/notes` is protected by Next.js Proxy (`src/proxy.ts`) and by Postgres **Row Level Security** — each row is readable/writable only by its owner; anonymous requests are rejected
- Server Actions for all mutations (`src/app/notes/actions.ts`)
- Handles both Supabase email-confirmation modes (`/auth/confirm` route exchanges `code` or `token_hash`)

## Stack

| Layer                | Choice                                                                         |
| -------------------- | ------------------------------------------------------------------------------ |
| Framework            | Next.js 16.5 (App Router, Turbopack, `cacheComponents`)                        |
| Language             | TypeScript (strict)                                                            |
| UI                   | Tailwind CSS 4 + shadcn/ui (`radix-nova`), lucide-react                        |
| Backend              | Supabase (Postgres + Auth + RLS) via `@supabase/supabase-js` + `@supabase/ssr` |
| Unit/component tests | Vitest + Testing Library + jsdom                                               |
| E2E tests            | Playwright (Chromium)                                                          |
| CI                   | GitHub Actions (`.github/workflows/ci.yml`)                                    |
| Hosting              | Vercel (push to `main` → production; PRs → preview)                            |

## Local setup

1. Install dependencies:

   ```powershell
   pnpm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and publishable key (Project Settings → API Keys). Never put the `service_role` / secret key in the browser or repo.

3. Start the dev server and open http://localhost:3000:

   ```powershell
   pnpm dev
   ```

4. Apply the database migration (`supabase/migrations/20261226000000_create_notes.sql`) in the Supabase SQL Editor on a fresh project. It creates `public.notes` with RLS enabled and owner-only policies.

For this demo app, Supabase **Confirm email** is turned off (Authentication → Sign In / Providers → Email → User Signups) so signup logs the user in immediately.

## Scripts

| Command                             | What it does                                                  |
| ----------------------------------- | ------------------------------------------------------------- |
| `pnpm dev`                          | Dev server (http://localhost:3000)                            |
| `pnpm build` / `pnpm start`         | Production build / serve it                                   |
| `pnpm lint`                         | ESLint                                                        |
| `pnpm typecheck`                    | `tsc --noEmit`                                                |
| `pnpm test`                         | Unit + component tests (Vitest, single run)                   |
| `pnpm test:watch`                   | Vitest watch mode                                             |
| `pnpm test:e2e`                     | Playwright E2E (runs `pnpm start` automatically; build first) |
| `pnpm format` / `pnpm format:check` | Prettier write / check                                        |
| `pnpm verify`                       | lint + typecheck + test + build                               |

## Testing

- **Unit & component tests** live next to the code they test (`src/**/*.test.ts(x)`):
  - `src/lib/notes.test.ts` — title/id validation
  - `src/app/notes/actions.test.ts` — Server Actions with a mocked Supabase client (validation, auth, not-found, error paths, revalidation)
  - `src/app/notes/note-item.test.tsx`, `notes-manager.test.tsx` — notes UI behaviour with mocked actions
  - `src/app/login/login-form.test.tsx`, `src/app/signup/signup-form.test.tsx` — auth forms with a mocked Supabase browser client
- **E2E**: `e2e/notes.spec.ts` runs the real journey against a production build + real Supabase: sign up (fresh Gmail plus-address per run), create → edit → reload → delete a note, signed-in home state, sign out, protected redirect, wrong-password error, sign back in.
  - Locally: `pnpm build; pnpm test:e2e` (uses the bundled Chromium; set `PLAYWRIGHT_CHANNEL=msedge` to use installed Edge instead).
  - Against a deployed URL: `$env:PLAYWRIGHT_BASE_URL="https://first-web-app-seven-pi.vercel.app"; pnpm test:e2e`.
  - `E2E_EMAIL_BASE` sets the Gmail name used before the `+tag` (default `typhoontanny`).
- Each E2E run creates a throwaway user in Supabase Auth; delete unneeded ones under **Authentication → Users**.

## CI

`.github/workflows/ci.yml` runs on every push to `main`, every PR, and manual dispatch: install → `format:check` → `lint` → `typecheck` → `test` → `build` → Playwright E2E on Ubuntu. On failure it uploads the Playwright report as an artifact.

The two public Supabase values and `E2E_EMAIL_BASE` are stored as GitHub **Actions Variables** (Settings → Secrets and variables → Actions → Variables), not secrets, because the URL/publishable key are browser-safe. Never add the `service_role` key to the repo or to public env vars.

## Database & security notes

- Migration: `supabase/migrations/20261226000000_create_notes.sql` — table `public.notes`, index, RLS enabled, four owner-only policies (`to authenticated`), `revoke ... from anon`, `grant ... to authenticated`.
- Secrets: `.env*` is gitignored except `.env.example`. `NEXT_PUBLIC_*` values are public by definition; everything else must stay server-side.
