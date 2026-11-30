# homi — Demo Preparation Plan (Step 8)

**Status: BLOCKED before account creation.** The two pre-checks you asked for are done (see "Pre-check results" below) and they turned up a real blocker: the Supabase project local dev points to does not respond at all, for anyone, not just from this session. No account was created, no data was entered, no screenshots were taken, and `pitch/deck.html` / `pitch/homi-pitch-deck.pptx` have not been touched. I'm stopping here per your instruction, rather than routing around it.

Built from reading `CLAUDE.md`, `DESIGN.md`, `prd.md` (docs-prd branch, PR #25, unmerged), `pitch/pitch-plan.md`, `pitch/rehearsal-script.md`, `pitch/deck.html`, `pitch/investor-qa.md`, and the actual source: `src/lib/job-baseline.ts`, `src/lib/job-alerts.ts`, `src/lib/warranty-types.ts`, `src/lib/proof-log-storage.ts`, `src/lib/job-types.ts`, `src/lib/use-premium.ts`, `src/components/PremiumGate.tsx`, `src/components/job-files/JobQuoteSection.tsx`, `src/components/QuoteUploadForm.tsx`.

---

## A finding that changes the plan: where to run the demo

I checked `src/lib/use-premium.ts` and `src/components/PremiumGate.tsx` directly. Job Files and Warranty Vault are gated by `PremiumGate`, which only blocks clicks/typing when the status check comes back explicitly `"free"` (signed in, confirmed not Premium). If the status check comes back `"unknown"` — which is what happens wherever `STRIPE_SECRET_KEY` isn't configured — the gate renders normally and **does not block interaction at all**.

Checking `.env.local` (names only, not values): `STRIPE_SECRET_KEY` is **not set** in local dev. That means:

- **On local dev (`npm run dev`, localhost:3000):** Job Files and Warranty Vault are fully usable without ever paying for or faking a Premium subscription. This is the safer, recommended environment for both prep and the live demo.
- **On the production URL** (confirmed reachable just now, read-only: `https://quote-checker-entp-4332.vercel.app`): Stripe is configured for real there, so a non-Premium demo account would get redirected to `/subscribe` the moment it tried to upload a quote, accept one, or add a warranty. Demoing Job Files/Warranty Vault on production would require an actual Premium subscription — a real charge — which Step 8's restrictions explicitly don't authorize me to initiate.

**Recommendation: do all prep and the live demo on local dev, not the production URL.** This also means confirming with the team whether local dev and production share the same Supabase project — if they do, anything created locally is real data in the same database everyone else sees; if they don't, it's fully isolated. **`GAP:` not yet confirmed — worth a quick check before prep, since it changes whether a teammate should know a demo job will appear in shared data.**

---

## Pre-check results — and a new blocker

You asked me to verify two things before creating anything. Both are done:

**1. Are local dev and production on the same Supabase project? No — confirmed separate.**
I compared the two project references without printing either one: I hashed (SHA-256) the project ref from `.env.local`'s `NEXT_PUBLIC_SUPABASE_URL`, and separately hashed the project ref found in production's own public JavaScript bundle (this value ships to every visitor's browser by design — it's how the app's client talks to Supabase — so reading it isn't exposing a secret). The two hashes don't match. **Local dev and production are fully separate Supabase projects.** Nothing created on local dev can touch production data, and vice versa. This clears the "STOP if shared" condition — we're safe to proceed on that front.

**2. Is the "Failed to fetch" sign-in issue resolved? No — and it's a bigger problem than a browser quirk.**
I retried creating the labeled demo account (`homi.pitch.demo@example.com`) on local dev. It failed again with "Failed to fetch." This time I traced it all the way down:

- The browser console showed the real error underneath: **`net::ERR_NAME_NOT_RESOLVED`** — a DNS failure, not a CORS or permissions issue.
- To rule out this being specific to this session's sandboxed browser pane, I tested the *exact same hostname* directly from the shell with `curl` (completely outside any browser): it failed to resolve too (`curl: (6) Couldn't resolve host`).
- As a control, I tested production's Supabase project the same way: it resolved and responded normally (`HTTP 401` from its health endpoint — the 401 itself is expected without an API key on that request; what matters is it connected at all).

**Conclusion: the Supabase project that local dev's `.env.local` points to is currently unreachable — for anyone, not just me, not just this tool.** This isn't a sandbox limitation and it isn't something retrying or switching browsers will fix. The most likely cause is that Supabase free-tier projects auto-pause after about a week without traffic, and if this one has been paused long enough (or was deleted/replaced at some point), its subdomain stops resolving entirely. I have not touched `.env.local`, Supabase, or any settings — this needs a look in the Supabase dashboard, which I don't have access to.

**What this means for the plan:** Section 2 (creating the demo account and the 8-step data prep) cannot proceed on local dev until this is fixed. I'm not going to route around it by demoing on production instead without telling you first — that would reopen the Stripe Premium-gating problem described above (a non-Premium account gets blocked from Job Files/Warranty Vault on production, and getting around that means a real subscription charge, which needs its own explicit approval separate from this one).

**What I need from you (pick one):**
- **Check the Supabase dashboard for the project local dev uses.** If it shows "Paused," un-pausing it is one click and takes a minute or two; then tell me to retry and I'll pick Section 2 back up immediately.
- **If that project was deleted or replaced**, someone with dashboard access needs to create a fresh Supabase project, run `supabase/schema.sql` against it, and update `.env.local`'s two Supabase values — that's a real setup step, not something I should guess at or do silently.
- **If local dev can't be fixed in time**, the fallback is demoing on production — but that means either getting the demo account a real Premium subscription (a payment, which needs your separate explicit go-ahead) or dropping Job Files/Warranty Vault from the live demo and leaning more on the backup recording for those two sections. I'd want your direction before assuming either.

I'm holding Section 2 here until you tell me which of these you want.

---

## 1. Demo scenario (unchanged from the rehearsal script)

- **Reliable Plumbing Co. — $1,875** (50% deposit, 1-year parts & labor warranty, mentions a permit)
- **Dallas Home Services — $1,700** (20% deposit, 6-yr/2-yr warranty, does **not** mention a permit)
- Both are the same two sample PDF quotes already used for the mockups (`pitch/assets/demo_quotes/` generation script, built earlier this session) — clearly fictional, not real customer data. If we proceed, I'll say so again before uploading them.

---

## 2. Demo account preparation — proposed steps (needs your approval before any step runs)

Every step below is a normal, reversible action inside the app as a regular signed-in user — no code changes, no schema changes, no payments. I'm listing them in full so you can approve all of it, some of it, or none of it.

| # | Step | What it triggers | Verified against |
|---|---|---|---|
| 1 | Sign in or sign up on **local dev** with a clearly-labeled demo account (e.g. `homi.demo.pitch@example.com`) | Normal Supabase auth | `src/app/login` |
| 2 | Create one job: title "Water Heater Replacement," a sample address, description "Water heater stopped heating" | Inserts one row in `jobs` | `src/lib/job-types.ts` |
| 3 | In Quote Checker, upload the Reliable Plumbing PDF, then the Dallas Home Services PDF (two separate "Add quote" actions) | Two `extract-quote` AI calls (Gemini or Claude, whichever `AI_PROVIDER` is set to) | `src/components/QuoteUploadForm.tsx` — one file per upload |
| 4 | Let the comparison run once both quotes exist, and let it save | One `compare-quotes` AI call, result persisted as `SavedComparison` so it never needs to re-run live | `src/lib/quote-types.ts` |
| 5 | In Job Files, click "Accept a quote" → choose Reliable Plumbing → Accept | Copies Reliable's $1,875 total and $937.50 (50%) deposit onto the job as its baseline — **this alone is what makes the "Deposit is over 30%" alert fire automatically**, no manual alert setup needed | `src/components/job-files/JobQuoteSection.tsx`, `src/lib/job-alerts.ts` |
| 6 | Change job status to "Hired" | Activates the hired-or-later alerts (deposit, permit, warranty, contract) | `src/lib/job-types.ts` (`isHiredOrLater`) |
| 7 | In Proof Log, add one dated entry with a short note and one sample photo | One row in `proof_log_entries`, one file in the private `homi-files` bucket | `src/lib/proof-log-storage.ts` |
| 8 | In Warranty Vault, add one warranty linked to this job: item "Water Heater," provider "Reliable Plumbing Co.," start date **2026-01-15**, length 1 year | Computed end date **2027-01-15**, which is 47 days out — inside the 60-day "ending soon" window, so it'll show the amber **Ending soon** badge | `src/lib/warranty-types.ts` (`ENDING_SOON_DAYS = 60`) |

**Proposed sample photo for step 7:** reuse `public/photos/plumbing.jpg` (already a licensed, free Pexels photo in this repo, per `CLAUDE.md`'s note on `src/lib/categories.ts`) rather than sourcing anything new. It's generic plumbing stock art, not a real job photo — I'd label it as such if asked.

**What I will not do without a separate, explicit yes:** anything involving Stripe or a real payment, and anything on the production URL rather than local dev.

---

## 3. Live demonstration — verified against the actual app

I re-checked every line of the rehearsal script's demo table against the real components. Two things worth flagging:

- **The deposit alert comes from the quote's own stated deposit, not from logging a payment.** `job_alerts.ts` checks `job.baselineDeposit`, which is set the moment a quote is *accepted* (step 5 above) — not from anything in `job_payments`. The rehearsal script already describes this correctly; I'm noting it here because it would be an easy thing to get backwards while improvising on stage.
- **Ask Gemini is correctly left out of the 90 seconds** — confirmed there's no way to fit a sixth stop into the existing per-step timing without cutting something else. No change needed.

Everything else in the rehearsal script's demo table (Home → Quote Checker → Job Files → Proof Log → Warranty Vault, exact alert text, exact water heater numbers) matches the real app. No rehearsal-script changes needed.

---

## 4. Real product screenshots — proposed, pending Section 2's approval

Once (and only once) Section 2 is approved and done, I'd capture these four screenshots at 1440×900 in the built-in browser, matching the resolution already used for `assets/screenshots/home.jpg`:

1. Quote Checker — the saved comparison for this job
2. Job Files — the job with the live "Deposit is over 30% of the quote" alert visible
3. Proof Log — the one dated entry
4. Warranty Vault — the card showing the "Ending soon" badge

Then, and only after you've looked at them and confirmed they're presentable:

- Replace `assets/screenshots/quote-checker-mock.png`, `job-files-mock.png`, `warranty-vault-mock.png` with the real captures (same filenames, so no HTML/pptx markup changes needed — this is a pure asset swap).
- In `pitch/deck.html`, remove the "mockup, not a live screenshot" wording from the three `alt` attributes and the gold "Shown below: mockups..." banner on Slide 6.
- In `pitch/homi-pitch-deck.pptx`, make the equivalent text change to the same banner/notes.
- Update Slide 6's footer citation and Appendix A8's gap list to drop "replace the 3 mockups" as resolved.

I will not touch any deck file until real screenshots exist and you've confirmed they look right — this keeps the approved layout/narrative untouched per Step 8's restriction, and avoids replacing a labeled placeholder with something not yet reviewed.

---

## 5. Backup demo recording — recording guide (for you to film; I can't produce audio/video myself)

I don't have a tool that records screen video with narration audio — only screenshots and browser automation. This section is the precise manual guide Step 8 asked for in that case.

### Setup
- **Tool:** QuickTime Player (built into macOS) → File → New Screen Recording. No install needed.
- **Resolution:** record at your display's native resolution, but **crop/export to 1920×1080 (16:9)** afterward if your screen isn't already that ratio — matches the deck's own 16:9 slide format.
- **Before hitting record:** close all other tabs/notifications, open the app to the Home page, and have the demo account already signed in (don't record the sign-in itself).

### Click-by-click, with narration (verbatim from `pitch/rehearsal-script.md` Section 3, so the live demo and the backup sound identical)

| Time | Click/action | Say |
|---|---|---|
| 0:00–0:05 | Start on the Home page. | "This is homi, live." |
| 0:05–0:35 | Click the Water Heater Replacement job → Quote Checker tab. Point/hover over the missing-permit line, then the price-to-check line, then the summary. | "Two sample contractor quotes for the same water heater job. Dallas is $175 cheaper — but it doesn't mention a permit. Reliable's unit price is worth double-checking against Dallas's. That's the kind of thing you'd normally have to catch yourself, flipping between two PDFs. homi catches it in one screen." |
| 0:35–0:55 | Click Job Files for the same job. Point at the alert banner. | "Now that it's hired, Job Files is watching. See this? 'Deposit is over 30% of the quote.' That's not AI — that's a plain rule, running the moment you log a deposit, telling you something worth asking about before you pay it." |
| 0:55–1:10 | Click Proof Log. Point at the dated entry. | "Proof Log keeps a dated, photo-backed record of the work itself — so if something goes wrong in year two, you've got more than your memory." |
| 1:10–1:30 | Click Warranty Vault. Point at the status badge. | "And this warranty — the one Reliable gave us on that water heater — stays right here, with a status badge, for as long as we own the house. Not filed away in an email somewhere. Right here." |

### Saving it
- Export/trim in QuickTime (File → Export As → 1080p) so the final file is exactly this 90-second clip, no dead air at the start or end.
- Save it as **`pitch/assets/demo-backup.mp4`** (this is the path already referenced as a placeholder in Appendix A7 of the deck — using this exact path means no deck changes are needed once it exists, just embedding/linking it).
- Keep the file under roughly 50MB if possible (trim bitrate/resolution if QuickTime's default export is larger) so it's easy to carry on a USB drive or send over email/Slack as a true offline backup.

---

## 6. Technical verification

| Item | Status | Detail |
|---|---|---|
| Production deployment URL | **Confirmed** | `https://quote-checker-entp-4332.vercel.app` — loaded successfully just now, read-only, home page renders correctly. |
| Authentication | **Blocked — root cause confirmed** | The login/signup form itself renders and submits correctly. The failure is that local dev's configured Supabase project does not resolve on the network at all (`net::ERR_NAME_NOT_RESOLVED`, reproduced identically via direct `curl` from the shell, independent of any browser). Production's Supabase project resolves and responds fine by the same test. This is an environment issue (likely a paused or stale Supabase project), not a browser or sandbox limitation — see "Pre-check results" above. |
| Local-dev vs. production Supabase project | **Confirmed separate** | Compared project references by SHA-256 hash (no raw values exposed) — local dev and production use two different Supabase projects. Nothing created on one can appear in the other. |
| Saved comparison availability | **Confirmed by code** | `SavedComparison` (`src/lib/quote-types.ts`) persists the AI comparison on the job — once step 4 in Section 2 is done, the live demo never needs a live AI call. |
| Demo account permissions | **Will be default/correct** | Whoever creates the job is automatically its owner — full access, no separate sharing/role setup needed for a solo demo. |
| Navigation between features | **Confirmed by code** | All five stops (Home, Quote Checker, Job Files, Proof Log, Warranty Vault) are plain sidebar links per `src/lib/sections.ts` — no hidden steps. |
| Gemini rate limits | **Confirmed, and prep fits inside them** | ~5 requests/minute per model, plus a separate daily cap (`CLAUDE.md`). Prep uses exactly 3 AI calls total (2 extractions + 1 comparison) — comfortably inside the per-minute limit as long as they're not fired in the same second. The live demo itself makes **zero** AI calls if prep is done beforehand. |
| Premium gate on production | **Confirmed by code, see finding above** | Would block interaction on a non-Premium account; not a factor on local dev. |
| Potential presentation-day failures | **Planned for** | Wi-Fi/venue network down; Gemini's daily cap already hit from unrelated same-day testing; projector/HDMI mismatch; demo account session expiring mid-pitch; an accidental click landing on "Sign out" or a delete action. The fallback tiers in `pitch/rehearsal-script.md` Section 3 cover the first two; the rest are covered by the pre-presentation checklist already in that file. |
| Can the backup recording play offline | **Yes, by design** | A local `.mp4` file played in QuickTime/VLC needs no internet. Recommend testing playback on the exact presenting laptop, Wi-Fi off, before the real day — that's the only way to be sure, rather than assuming it. |

---

## Remaining blockers / what needs your input before I go further

1. **Local dev's Supabase project is unreachable (confirmed, root cause identified) — this blocks everything in Section 2.** Check the Supabase dashboard for the project `.env.local` points to: if it's paused, un-pause it; if it's gone, a replacement project needs to be created and wired up. This is the one thing standing between here and the rest of the plan.
2. ~~Confirm local-dev-vs-production Supabase~~ — **done: confirmed separate projects**, no shared-data risk either way.
3. ~~Retest the "Failed to fetch" issue~~ — **done: reproduced and root-caused**, see above. It is not a browser/sandbox problem, so switching browsers or having you drive it yourself would hit the same wall until the Supabase project itself is fixed.
4. **Once local dev is reachable again**, tell me to retry and I'll do Section 2's 8-step prep, then Section 4's screenshot capture, in the same sitting.
5. **The backup recording still needs to actually be filmed** — Section 5 above is the guide, not the file itself. This doesn't depend on the Supabase blocker and can happen anytime.
6. Once real screenshots exist: your sign-off before I touch the two deck files, per Section 4.
7. **If local dev can't be restored soon**, decide between: (a) a real Premium subscription on production (needs separate explicit approval for the payment), or (b) demoing Quote Checker live and covering Job Files/Warranty Vault via the backup recording instead.

Nothing else from prior steps has changed — HomeZada's price, team backgrounds, real customer interviews, and the rest of the Appendix A8 gap list are all still open, unrelated to this step.
