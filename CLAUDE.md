# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this project is

**homi** is a group project for ENTP 4332 (entp6314). It helps homeowners understand a repair quote before agreeing to the work. It checks price context, missing scope items, quote differences, deposit terms, and warranty language. Then it helps the homeowner request comparable bids and keep a reliable record of the job.

The app has four sections, linked from the home page and the sidebar:

- **Quote Checker** (`/quote-checker`): analyze a contractor's repair quote
- **Job Files** (`/job-files`): keep the documents for each job together
- **Warranty Vault** (`/warranty-vault`): store and review warranty terms
- **Proof Log** (`/proof-log`): keep a reliable record of the work

All four sections and the home page are built and save to Supabase. Job Files and Warranty Vault
are part of **homi Premium** (Stripe, see below); Quote Checker and Proof Log are free.

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript
- Tailwind CSS v4 (configured via `@import "tailwindcss"` in `src/app/globals.css` — there is no `tailwind.config.js`)
- ESLint 9 flat config (`eslint.config.mjs`) with `eslint-config-next`
- npm as the package manager (commit `package-lock.json`)
- `@anthropic-ai/sdk` — used by the Quote Checker's two API routes
  (`src/app/api/extract-quote`, `src/app/api/compare-quotes`) to read
  uploaded quote files and compare them. Requires an `ANTHROPIC_API_KEY` in
  `.env.local` (not committed — get a key at console.anthropic.com).
- `@google/genai` — optional Google Gemini support for the same two routes
  (`src/lib/gemini.ts`). Off by default; set `AI_PROVIDER=gemini` and a
  `GEMINI_API_KEY` in `.env.local` (get a key at aistudio.google.com/apikey)
  to use it instead of Claude. Optional `GEMINI_MODEL` picks the model
  (defaults to `gemini-3.5-flash`). There is deliberately no automatic fallback to Claude
  (the group chose not to pay for the Claude API). `getGeminiProblem` in `src/lib/gemini.ts`
  tells a per-minute limit, the daily limit, a model with no free quota, and "busy" apart from
  Google's error, so people see which one happened and the server log says the exact reason.
  The "Ask Gemini" chat button (`src/components/GeminiButton.tsx`, on the home page and
  Quote Checker) calls `src/app/api/ask-gemini` and only needs `GEMINI_API_KEY`. Chats
  are saved per person in `muse_conversations` / `muse_messages` (`src/lib/chat-storage.ts`);
  the newest conversation reopens on sign-in, "New chat" starts another, "History" lists
  past conversations to reopen or delete, and signing out clears the panel. Quotes and
  chats go to Gemini's free tier; the group accepted that while it's a class project with
  no real users — revisit before real people use it.
  Gemini's free tier allows about 5 requests per minute per model.
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`) — Postgres database, email/password
  sign-in, and file storage. Needs `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (both safe to expose: the
  publishable key can only do what row level security allows). Never put the secret /
  service-role key in a `NEXT_PUBLIC_` variable.
  - `supabase/schema.sql` is the whole database: tables, row level security, the
    `share_job` function, and the private `homi-files` storage bucket. To change the
    database, edit this file and re-run it in the Supabase SQL Editor (it is safe to run
    more than once). New tables need an explicit `grant ... to authenticated` — this
    project does not grant table access automatically — plus RLS policies.
  - Data model: everything hangs off **jobs** (status: getting quotes, hired, in
    progress, done; plus address, description, permit, the picked `contractor_id`, and the
    accepted quote's numbers copied into `baseline_*`). A job has `quotes` (with the Quote
    Checker's comparison saved in `analysis`), `job_files`, `job_payments`,
    `job_change_orders`, `proof_log_entries`, and `warranties`. `contractors` is each
    person's own list; a database trigger only lets you put your own contractor on a job. `job_members`
    shares a job with another account as an editor or viewer. `muse_conversations` /
    `muse_messages` hold the Ask Gemini chat history, private to each person. `profiles` is created on sign-up
    (people who share a job can read each other's, for the email; a trigger keeps its email in
    step when someone changes theirs). `account_details` holds each person's name, phone and
    home address for the Manage account page, readable only by its owner.
  - Delete rules: deleting a job deletes its quotes, files and proof log, but only
    unlinks its warranties (`job_id` becomes null); the app asks whether to keep them.
    Deleting an account deletes everything that person owns. Uploaded files are not
    removed by the database — the app deletes them first (storage rules look up the
    job or warranty, so files must go before the row).
  - Files live in `homi-files` under `jobs/<job id>/…` or `warranties/<warranty id>/…`;
    storage policies give the same access as that job or warranty.
  - Client code: `src/lib/supabase/` (browser and server clients, session proxy,
    `currentUserId`), `src/lib/*-storage.ts` (one per table group), `src/proxy.ts`
    (sends signed-out visitors to `/login`). A blocked update/delete returns no error
    and zero rows, so storage functions use `.select()` and check the count.

- Stripe (`stripe` npm package, server only) — homi Premium, $8/month or $80/year, through
  Stripe Checkout. Needs `STRIPE_SECRET_KEY` in `.env.local` and in Vercel (use `sk_test_…`
  keys outside production). `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is set too but no code reads it
  yet: Checkout is a redirect to a page Stripe hosts, so the browser never needs a key.
  - One-time setup per Stripe account: `node scripts/setup-stripe.mjs` creates the "homi Premium"
    product and its prices, which the app finds by lookup key (`homi_premium_monthly`,
    `homi_premium_yearly`), so no price IDs go in env vars. Safe to run more than once. The
    Customer Portal settings may need saving once in the Stripe dashboard.
  - Stripe is the source of truth: Premium means the Stripe customer with your email has an
    active or trialing subscription (`isPremium` in `src/lib/stripe.ts`). Nothing is stored in
    Supabase and there are no webhooks.
  - Routes in `src/app/api/stripe/`: `checkout` (start a subscription), `status` (is this visitor
    Premium?), `portal` (Stripe's page to cancel, switch plan or update the card). All three are
    public in `src/lib/supabase/proxy.ts`: you can pay before signing up, and Premium unlocks
    when you sign in with the same email. After paying signed out, `status` keeps the email
    Stripe confirmed in the `homi_paid_email` cookie, signed with the Stripe secret key so it
    can't be forged.
  - `/subscribe` (`src/components/SubscribeApp.tsx`) shows the Standard (free) and Premium plans.
    `PremiumGate` (`src/components/PremiumGate.tsx`) wraps the Job Files and Warranty Vault pages:
    free users can look around, but clicking or typing sends them to `/subscribe`. `usePremium`
    (`src/lib/use-premium.ts`) only locks when it knows you're on the free plan, so a Stripe outage
    never locks people out.
  - The gate is in the page only. Data still goes straight from the browser to Supabase, so a free
    user could reach Premium data by calling Supabase directly. Enforcing it would need a database
    rule.
- Warranty reminder emails — once a day, Vercel Cron (`vercel.json`, 14:00 UTC, about 8–9am
  Central; Hobby plan crons run once a day and may fire any time within that hour) calls
  `src/app/api/cron/warranty-reminders`. It emails each person one message listing warranties
  whose `expires_on` falls inside their reminder window (7–90 days, default 30, on by default;
  warranties with no length are skipped), then records them in `notification_log` so each
  warranty is reminded about once per end date. Logic and the email itself:
  `src/lib/warranty-reminders.ts`; dates use Central time (`src/lib/notification-types.ts`).
  Needs, in `.env.local` and Vercel:
  - `SUPABASE_SECRET_KEY` — Supabase's secret key (`sb_secret_…`). It skips row level security,
    so it's used only in `src/lib/supabase/admin.ts`, only from these server routes. Never
    `NEXT_PUBLIC_`.
  - `RESEND_API_KEY` — from resend.com. Email is sent with a plain `fetch` to Resend's API
    (`src/lib/email.ts`), no package. Optional `EMAIL_FROM`; until a domain is verified in
    Resend it must stay `homi <onboarding@resend.dev>`, which only delivers to the Resend
    account owner's own email.
  - `CRON_SECRET` — any long random string. Vercel sends it as `Authorization: Bearer …`; the
    route refuses anything else (it's public in the proxy). Run it locally with
    `curl -H "Authorization: Bearer $CRON_SECRET" localhost:3000/api/cron/warranty-reminders`.
  - Optional `APP_URL` for links in emails (defaults to Vercel's production domain, else
    localhost).
  The account page's **Notifications** tab saves `notification_settings` and has "Send me a test
  email" (`/api/notifications/test`, not logged). Every email has "Stop these emails" →
  `/unsubscribe?token=…` (a button, so link checkers can't unsubscribe anyone) and one-click
  `List-Unsubscribe` headers → `/api/notifications/unsubscribe` (POST). Both are public.
- Vercel Web Analytics (`@vercel/analytics`) — `<Analytics />` from `@vercel/analytics/next`
  is the last child of `<body>` in `src/app/layout.tsx`. It counts page views on the deployed
  site only (nothing in local dev) and is viewed under the project's Analytics tab in Vercel
  (Hobby plan: 50,000 events/month, no custom events). No third-party cookies; Vercel identifies visitors
  by a hash of the request that is discarded after 24 hours. On Vercel the script and its
  page-view requests use a random per-project path (like `/f8c69566d99462bf/script.js` and
  `.../view`) that Vercel handles before `src/proxy.ts` runs, so signed-out visits are counted
  without any proxy change. The proxy matcher also skips `_vercel`, which covers the older
  `/_vercel/insights/*` path the package falls back to.

Next.js 16 has breaking changes versus older versions. Before writing framework code, check the bundled docs in `node_modules/next/dist/docs/` rather than relying on memory (see `AGENTS.md`).

## Commands

```bash
npm install      # install dependencies
npm run dev      # start dev server at http://localhost:3000
npm run build    # production build (also type-checks)
npm run lint     # run ESLint
```

There is no test runner configured yet.

## Layout

- `src/app/` — App Router routes. `layout.tsx` is the root layout (fonts, metadata), `page.tsx` is the home page, and each section has its own folder (e.g. `src/app/quote-checker/page.tsx`).
- `src/lib/sections.ts` — the single list of app sections (title, route, icon). The home page and placeholders read from it, so add or rename sections here.
- `src/components/` — shared components (`SectionIcon`, `ComingSoon`, `AccountMenu`, `GeminiButton`) and each section's UI.
- Jobs: `src/lib/job-types.ts`, `src/lib/job-storage.ts`, `src/lib/use-jobs.ts` (loads jobs and remembers the selected one, shared by Quote Checker, Job Files and Proof Log), and `src/components/JobBar.tsx` (the job picker, create/status/share/delete).
- Job Files (`/job-files`): a neutral record of one repair job. `src/components/JobFilesApp.tsx` loads the job's record; one component per section in `src/components/job-files/`. The page has the alerts and four sections: job details + permit, contractor, **Money & payments** (`JobMoneySection`: the totals, then `JobQuoteSection` for the accepted quote, `JobPaymentsSection`, and change orders, all in one card), and files. `JobPaymentsSection` lists the payments made. Its "Scan a document" (`JobPaymentScan`) takes a photo or upload of a contract, receipt, invoice, payment schedule or change order, shrinks big photos in the browser (`src/lib/shrink-image.ts`), and sends it to `src/app/api/scan-payment` (same Claude/Gemini switch as the Quote Checker; shape and clean-up in `src/lib/payment-scan.ts`). It reads the contractor (name, phone, license), job details (address, work, permit), the original quoted total, deposit and warranty terms, every payment already made (amounts still due are left out) and every change order, and merges them into the **Edit all details** form (`src/lib/job-draft.ts` `mergeScan`: fills only empty fields, skips payments/change orders already listed). That form (`JobFullEditor`) puts the whole job on one page as unsaved changes; the bar at the bottom of Job Files has **Edit all details** / **Cancel** and **Save**. `saveDraft` writes only what changed: payments and change orders first, then the contractor (reused by name or added to the person's list), then the job row (a changed quoted total clears `accepted_quote_id`), then the scanned file. Storage: `contractor-storage.ts` (the homeowner's reusable contractor list; bring-your-own, never lead fees), `job-baseline.ts` (accepting a quote copies its total, deposit and warranty terms onto the job), `job-ledger-storage.ts` (payments, change orders), `job-file-storage.ts` (uploads to `homi-files` under `jobs/<id>/files/`). `src/lib/job-alerts.ts` computes the alerts in plain code, no AI: deposit over 30% of the quote, change orders raising the price, paid more than quote + change orders, no permit recorded once hired, no warranty, no contract once hired.
- Proof Log (`/proof-log`): a dated record of the work on a job, with optional photos. `src/components/ProofLogApp.tsx` loads the selected job's entries; the form and list are in `src/components/proof-log/`. Storage: `src/lib/proof-log-types.ts` and `src/lib/proof-log-storage.ts` (rows in `proof_log_entries`, photos in `homi-files` under `jobs/<id>/proof-log/<entry id>/`, 10MB per photo; deleting an entry removes its photos first).
- Location pricing (Quote Checker): the user enters a ZIP, kept at the end of the job's address, which picks a metro area (or the state, outside metros), and construction-trade wages there are compared with the US average (`src/lib/area-lookup.ts`, `/api/area-price`, `src/components/LocationPricing.tsx`). The percentage is plain code, no AI. Each quote line is also tagged High, Fair or Low against those adjusted ranges by keyword rules in `src/lib/price-rating.ts` (unclear lines are left unrated). `/api/compare-quotes` scales `cost-reference.json` by it. `src/lib/area-costs.json` (BLS and Census data, server only) is rebuilt yearly with `scripts/build-area-costs.mjs`.
- Quote Checker: `src/lib/quote-types.ts`, `src/lib/quote-storage.ts`, and `src/components/Quote*.tsx`.
- Warranty Vault: `src/lib/warranty-types.ts` (the warranty shape, end-date and status rules — "ending soon" is within `ENDING_SOON_DAYS` = 60), `src/lib/warranty-storage.ts` (saves to the `warranties` table and the `homi-files` bucket), and `src/components/Warranty*.tsx`. Adding a warranty: `WarrantyScanner.tsx` either sends a photo or PDF to `src/app/api/extract-warranty` (AI reads it via `src/lib/warranty-reader.ts`) or, with "Type it in myself", opens the same fields blank. Either way every field is editable before saving; `CameraCapture.tsx` is the webcam window on computers. Evals: `node --env-file=.env.local scripts/eval-warranty-reader.ts`.
- Sidebar: `src/components/AppShell.tsx` wraps every page from `src/app/layout.tsx`. It is a left
  sidebar on wide screens and a menu button on phones, built from `src/lib/sections.ts`, and is
  hidden on `/login` and `/auth`. It also puts `AccountMenu` in the top right of every page
  (in the phone bar on small screens).
- Account: `AccountMenu.tsx` shows "Hello, <first name>" and a round initial, or "Sign in"; its
  menu has Manage account, Plans and Sign out. `src/lib/use-account.ts` loads the greeting and
  `notifyAccountChanged()` refreshes it after a save. `/account` (`src/components/AccountApp.tsx`)
  shows one tab at a time (`/account#password` opens that tab): personal details, notifications (`account_details`), email (Supabase emails a confirmation link; the change
  lands back on `/auth/callback?next=/account`), password (checks the current one first; people
  who only use Google can set one), the plan and member-since. Storage and rules:
  `src/lib/account-storage.ts`, `src/lib/account-types.ts`. The first name falls back to the
  one Google gives until the person saves the form. Every password field uses `src/components/PasswordInput.tsx`, which
  has a show/hide eye button.
- Job categories: `src/lib/categories.ts` lists the "What needs fixing?" cards on the home page
  (HVAC, Pool, Roof, Plumbing, Electrical, Appliances, Other; photos in `public/photos/`, free
  Pexels photos). `/jobs` shows every card, and `/jobs/[slug]` shows one category with links to
  the four sections. `src/components/CategoryCard.tsx` draws a card.
- `public/` — static assets served from `/`.

## Design

homi has an official design system — read [`DESIGN.md`](DESIGN.md) before implementing or
modifying any UI. In short:

- Treat `src/app/globals.css` as the single source of truth for actual color, typography, and
  radius token values — `DESIGN.md` explains what they mean, globals.css has the real values.
- Keep using Tailwind CSS v4 (`@theme inline` in globals.css); don't introduce another styling
  framework or hardcode colors/font families in individual components.
- Use the official named colors (Espresso, Dark Cocoa, Mocha, Champagne, Warm Cream, Taupe,
  Soft Linen, Cedar, Sage, Terracotta Red, Antique Gold) or the semantic tokens built from them
  (`bg-primary`, `text-muted-foreground`, `border-border`, `bg-destructive`, etc.) for new UI.
  Some older components still use legacy utility names (`espresso`, `bark`, `walnut`, `cocoa`,
  `caramel`, `sand`, `beige`); these still work but are documented as pending migration in
  `DESIGN.md` — don't carry them into new UI.
- Headings, the "homi" wordmark, and page titles use `font-heading` (DM Serif Display, also
  aliased as `font-serif`); everything else uses `font-body` (Gabarito, also aliased as
  `font-sans`, and the default body font).
- Default border radius is `0.75rem` (`--radius`). Soft, rounded components are part of the brand.
- homi is dark-mode only — don't add a light theme unless explicitly instructed.
- Import alias `@/*` maps to `src/*`.

## Conventions

- Put API keys and other secrets in `.env.local`. All `.env*` files are gitignored — never commit them. If the app needs env vars, document their names (not values) here or in the README.
- Server-only secrets must not use the `NEXT_PUBLIC_` prefix; anything with that prefix is shipped to the browser.
- Prefer Server Components by default; add `"use client"` only for components that need state, effects, or browser APIs.
- This is a shared group repo: keep commits focused, and run `npm run lint` and `npm run build` before pushing to `main`.
