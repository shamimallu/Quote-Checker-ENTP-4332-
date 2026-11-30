# homi — Investor Pitch Plan (7:30 content, 8-minute slot)

**Status: updated 2026-11-30 to match the current app** (`main` at `46de97e`, every PR through #33). `pitch/deck.html` and `pitch/homi-pitch-deck.pptx` match this plan slide for slide. The speaking script (`pitch/rehearsal-script.md`) was **not** rewritten. The lines in it that are now out of date are listed at the end of this file.

Slide order (unchanged): **1 Problem · 2 Solution · 3 Why Now · 4 Market Size · 5 Competition · 6 Product Demo · 7 Business Model · 8 Team + Ask**, then the appendix (A1–A8).

---

## What changed in homi since the original deck

The deck was first built when `main` stopped at PR #21. Nine PRs have merged since. Every one was checked against its PR description and the code on `main`.

| PR | What shipped | Value to a homeowner | Where it shows up in the deck |
|---|---|---|---|
| #23 | **Warranty Vault scanning.** Take a photo or upload a PDF; AI reads it; every field stays editable before saving. "Type it in myself" also works. Webcam window on laptops. | No retyping warranty paperwork | Slide 2, Slide 3, Slide 7, A5 |
| #24 | **Job Files document scanning.** Photo or PDF of a contract, receipt, invoice or change order fills in the contractor, job details, quoted total, deposit, warranty terms, payments and change orders. Nothing saves until the homeowner reviews it in **Edit all details**. | The job record builds itself from the paperwork they already have | Slide 2, Slide 3, Slide 7, A5 |
| #29 | **ZIP-code pricing in Quote Checker.** Enter a ZIP; homi compares construction-trade wages there with the U.S. average (BLS, May 2025; ZIP areas from Census) and tags each quote line **High, Fair or Low** against 20 common repairs. Plain code, no AI. | "Is this price fair *here*?" instead of a national average | Slide 2, Slide 6, Slide 7, A5 |
| #33 | **Warranty reminder emails.** A daily job emails each person about warranties ending inside their window (7, 14, 30, 60 or 90 days; default 30), once per end date, with one-click unsubscribe. | They don't miss a warranty before it runs out | Slide 2, Slide 7, A5 |
| #32 | **Manage account page** + "Hello, name" greeting: personal details, notification settings, email, password, plan. | Reminder settings live here | A5 (supporting only; not a headline feature) |
| #31 | **New catchphrase:** "Leave the home-work to homi." replaces "Your home, organized." in the app. | — | Slide 8 closing line |
| #28 | Collapsible sidebar | — | Not on slides (minor UI) |
| #30 | Next.js 16.4.6 security upgrade | — | A5 stack |
| #25 | PRD merged into `main` | — | Removed from the gap list |

**Not presented as finished:** warranty reminder emails are built, and a real test email was delivered. But until the team verifies an email domain in Resend, they only reach the account that owns the Resend login (PR #33). Every slide that mentions reminders says so in the footer or notes. Three remote branches (`stripe-premium`, `warranty-upload`, `revert-5-add-supabase-auth-database`) are old, closed work and are **not** in the deck.

---

## Sources used

- `prd.md` (now merged), `CLAUDE.md`, `DESIGN.md`, `src/app/globals.css`
- PR descriptions #23–#33 (`gh pr view`), and the full PR list (`gh pr list --state all`: 33 PRs, 30 merged)
- Code checked directly: `src/components/SubscribeApp.tsx` (plan copy), `src/app/job-files/page.tsx` and `src/app/warranty-vault/page.tsx` (which pages are Premium-gated), `src/lib/cost-reference.json` (20 reference repairs), `src/lib/area-costs.json` (BLS May 2025 data), `src/lib/notification-types.ts` (reminder windows), `src/app/api/extract-warranty` and `src/app/api/scan-payment` (both use the same Claude/Gemini switch), `vercel.json` (daily cron), `src/app/page.tsx` (tagline)
- Unchanged from the earlier plan: Discovery Report, `pitch/market-size.md` (all market-sizing verification), `pitch/investor-critique.md`, `pitch/investor-qa.md`
- `research/` and `strategy/` folders: **GAP: neither exists in the repo.** Nothing to read there.

---

## The narrative — homi as a connected repair-management platform

**Positioning (every slide):** homi helps homeowners **evaluate, manage and protect** a repair job: before they sign, while the work is underway, and after it's done.

**What's new in the story:** in the original deck, the "AI reads it for you" moment was the Quote Checker. Now homi reads the paperwork at all three stages: quotes before you sign, contracts and receipts during the job, warranties after. It also reminds you before a warranty runs out. That makes the "connected platform, not just a quote tool" claim much more concrete, so Slides 2, 3 and 7 now lead with it.

---

## Shared visual system (unchanged)

Espresso background on every slide; Mocha/Dark Cocoa surfaces with 0.75rem corners; DM Serif Display headlines in Warm Cream; Gabarito body text, with Taupe for secondary text. Status colors keep their meaning: **Sage** = verified/live, **Antique Gold** = assumption/caveat, **Terracotta** = risk/missing. Every slide's text and tables stay editable (nothing flattened to an image).

**Font note (new finding):** DM Serif Display and Gabarito are **not installed on the Mac this was checked on**. PowerPoint still rendered the headlines in a matching serif, but body text fell back to a default sans-serif. **GAP:** install both fonts on the presenting laptop, or present from `deck.html`, which loads them from Google Fonts.

---

## Slide-by-slide plan

### Slide 1 — Problem · Annia · 1:00
**Headline:** "Home repairs shouldn't be a guessing game." (unchanged)
**On-slide:** "A homeowner-first repair management platform — evaluate, manage, and protect every job." Three pills: unclear pricing · missing work · unclear terms. **53%** go over budget, **46%** face a significant delay.
**Evidence:** Clever Real Estate 2024 survey of 1,000 U.S. homeowners. Verified (`pitch/market-size.md`).
**Changed in this update:** nothing. Re-checked; still accurate.
**GAP:** the Discovery Report's 38% / 39% / 22% figures are still not independently confirmed, so they stay off the slide.

### Slide 2 — Solution · Annia · 0:45
**Headline:** "Before you sign. While it's underway. After it's done." (unchanged)
**On-slide (updated):**
- **Before · Quote Checker:** compare quotes before you sign — missing items, deposit & warranty terms, and every line rated High, Fair or Low for your ZIP code.
- **During · Job Files:** snap a contract or receipt and homi fills in the job for you to check. Automatic alerts for high deposits, missing permits, overpaying.
- **After · Warranty Vault:** scan a warranty with your camera or a PDF. homi tracks the end date and emails you before it runs out.
- Plus Proof Log and Ask Gemini (unchanged).
- Footer: "All live in the app today. Reminder emails are built and tested; reaching every user needs a verified email domain."

**Evidence:** PRs #23, #24, #29, #33; `src/lib/job-alerts.ts` (the overpaying alert is "paid more than quote + change orders"); `src/lib/price-rating.ts`.
**Changed:** all three descriptions now show the new capabilities. The old Warranty Vault line ("Job Files gently flags it if one's ever missing") undersold it and is gone.
**GAP:** reminder emails only reach the Resend account owner until a sending domain is verified.

### Slide 3 — Why Now · Osandi · 0:45
**Headline:** "The need is growing. The technology is ready." (unchanged)
**On-slide:** 42 years (median age of a U.S. owner-occupied home) · 47% (NAHB labor-shortage index, Sept 2026, up from 42% in Apr 2025). **Updated line:** "And AI can now read the paperwork homeowners already have — quotes, contracts, receipts, warranties, even a phone photo. homi does this today."
**Evidence:** NAHB / ACS (unchanged). Four AI routes now live: `extract-quote`, `compare-quotes`, `extract-warranty`, `scan-payment`.
**Changed:** the AI claim widened from "quote PDFs" to all the paperwork homi now reads. This is supported by #23 and #24.
**GAP (unchanged):** AI reading accuracy hasn't been measured at scale. There's an eval script for warranties (`scripts/eval-warranty-reader.ts`, 3 sample documents), but no accuracy figure exists to quote. The 47% mortgage-rate stat stays dropped.

### Slide 4 — Market Size · Osandi · 1:00
**Headline:** "Sized from real households — not repair industry dollars." (unchanged)
**On-slide:** TAM 86.99M households → $6.96B–$8.35B/yr; SAM 14.8M → $1.18B–$1.42B/yr; illustrative channel model 20 × 150 × 5% = 150 customers → $12,000–$14,400/yr.
**Changed:** nothing. The price ($8/mo, $80/yr) is unchanged, so every number still holds. ZIP-code pricing is U.S.-only, which fits a U.S. market size.
**GAP (unchanged):** the 50% "hire a pro" filter is the team's own estimate. The 34% AI-adoption proxy likely overstates homeowners. The channel-model inputs are placeholders.

### Slide 5 — Competition · Shami · 1:00
**Headline:** "Homeowner-first. One connected repair lifecycle." (unchanged)
**On-slide (updated):** pillar 2 now reads "compare the quotes, manage the job, keep the warranty — one record." The table gains a row, **Keeps warranty records**: Thumbtack/Angi ✗, HomeZada ✓, QuoteChecker.ai ✗, homi ✓.
**Evidence:** Discovery Report pp. 6–7 and Appendix A1 (HomeZada tracks maintenance and warranties; Thumbtack/Angi are lead-gen with no job management; QuoteChecker.ai is quote-only).
**Changed:** the new row shows the full lifecycle honestly. HomeZada gets credit for warranties, and homi is still the only one reviewed with a ✓ on every row.
**Deliberately not added:** a "local price check" row. Angi and others publish cost guides by area. Without checking each competitor, claiming they lack local pricing would be unsupported.
**GAP (unchanged):** HomeZada's live price still isn't confirmed. Competitor claims are each company's own public materials.

### Slide 6 — Product Demo · Shami · 1:30
**Headline:** "A 90-second walkthrough: one water heater, two quotes." (unchanged)
**On-slide:** the same five stops (Home → Quote Checker → Job Files → Proof Log → Warranty Vault). The Quote Checker step now reads "missing permit, lines rated High / Fair / Low for the area."
**Changed:** one step description. No new stops, so the rehearsed 90-second timing holds.
**GAP (high priority):**
- The three panels are still **labeled mockups**. Real screenshots are blocked because local dev's Supabase project doesn't resolve on the network (re-checked 2026-11-30; see `pitch/demo-preparation.md`). Mockups are kept, not redrawn, per the earlier instruction not to make more mockups while sign-in is blocked.
- The High/Fair/Low tags only appear if the demo job's address ends in a ZIP code. `demo-preparation.md` doesn't include that step yet.
- The existing Quote Checker mockup predates the High/Fair/Low tags, so it won't show them.

### Slide 7 — Business Model · Brightlyn · 0:45
**Headline:** "Free to evaluate. Paid to manage and protect." (unchanged)
**On-slide (updated):** $8/mo or $80/yr (unchanged). **Free:** Quote Checker + ZIP-code price check · Proof Log. **Premium:** Job Files — document scan + alerts · Warranty Vault — scan + reminder emails. LTV $180–$216, ÷ $45 CAC assumption = 4:1–4.8:1 (unchanged; still a projection).
**Evidence:** `CLAUDE.md` and `PremiumGate` usage in the code: only Job Files and Warranty Vault are gated.
**Changed:** the plan lists now say *what* you get, using the new features.
**GAP — the team must decide:** the in-app Plans page (`SubscribeApp.tsx`) lists **Proof Log under Premium**, but the code keeps Proof Log **free**. The deck follows the code. The Plans page copy or the gate needs to change so they match.
**GAP:** the new features add costs that aren't modeled: AI calls per scan, and Resend email cost (not checked). See A4.

### Slide 8 — Team + Ask · Brightlyn · 0:45
**Headline:** "Meet the team behind homi." (unchanged)
**On-slide (updated):**
- Contribution tags from merged PRs: **Shami** — Job Files, Gemini, account page, reminder emails · **Annia** — Quote Checker, Proof Log, PRD · **Osandi** — Warranty Vault, warranty & document scanning · **Brightlyn** — Stripe Premium, sidebar, ZIP-code pricing.
- **New line, "Our ask":** introductions to homeowners for interviews, and to home inspectors or agents for a referral pilot. This is non-financial and ties straight to milestones 1–2 and the A3 referral channel.
- Milestones (unchanged): customer validation → pilot launch → willingness-to-pay testing → retention testing.
- **Closing tagline updated to "Leave the home-work to homi."** to match the app (PR #31). The mission line is unchanged.
- Footer: "30 merged PRs. The ask is non-financial — no funding request."

**Changed:** eyebrow is now "Team + Ask"; tags reflect PRs #23–#33; PR count 26 → 30 merged; tagline.
**GAP:** no funding amount or use-of-funds exists in any project file. If the professor expects a dollar ask, the team has to set that number. The "Our ask" wording is proposed; the team should confirm it. Team background sentences and headshots are still placeholders.

---

## Timing and speakers (unchanged)

| Slide | Speaker | Time |
|---|---|---|
| 1 Problem | Annia | 1:00 |
| 2 Solution | Annia | 0:45 |
| 3 Why Now | Osandi | 0:45 |
| 4 Market Size | Osandi | 1:00 |
| 5 Competition | Shami | 1:00 |
| 6 Product Demo | Shami | 1:30 |
| 7 Business Model | Brightlyn | 0:45 |
| 8 Team + Ask | Brightlyn | 0:45 |
| **Content** | | **7:30** |
| Buffer | | 0:30 |
| **Slot** | | **8:00** |

No slide gained spoken content that needs more time. The new facts sit on the slides and in the notes.

---

## Appendix (A1–A8)

- **A1 Competitor matrix** — unchanged.
- **A2 Synthetic interviews** — unchanged, still labeled synthetic. Jessica Martinez's wish ("OCR of existing paperwork, not retyping") is now addressed by #23/#24. Worth saying in Q&A, but it's still a synthetic persona, not evidence.
- **A3 Market sizing + acquisition model** — unchanged content; spacing tightened (it overflowed by 12px in the browser).
- **A4 Unit economics** — new "not yet modeled" line: scanning AI calls and Resend email cost. Location pricing adds no running cost.
- **A5 Technical evidence** — updated stack (Next.js 16.4.6, Resend), AI providers now cover four routes, plus new cards for **ZIP-code pricing** and **Reminder emails**.
- **A6 Team contribution detail** — rebuilt from `gh pr list`: merged-PR counts (Shami 17, Annia 4, Osandi 4, Brightlyn 5 = 30) and key PRs, including #23–#33.
- **A7 Backup demo** — unchanged (not recorded yet).
- **A8 Known gaps** — updated (see below).

---

## Prioritized gap list

**P0 — affects what's on stage**
1. Pre-seed the demo job before going on stage (Gemini free tier ≈5 requests/min). **New:** add a ZIP to the demo job's address so the High/Fair/Low tags appear.
2. Restore local dev's Supabase project (its hostname still doesn't resolve), then capture real screenshots and replace the three Slide 6 mockups.
3. Decide whether Proof Log is free (current code) or Premium (current Plans page) and make the two match.

**P1**
4. Record the backup demo video (`pitch/demo-backup.mp4`).
5. Verify an email domain in Resend so reminder emails reach every user, or keep saying "built and tested" rather than "live for everyone."
6. Install DM Serif Display and Gabarito on the presenting laptop, or present from `deck.html`.
7. Confirm HomeZada's live price.
8. Run real customer interviews; validate the acquisition model with real partner conversations.
9. Confirm the Slide 8 "Our ask" wording, or replace it with a funding ask if the professor expects one.

**P2**
10. Model scanning and email costs (A4).
11. Source the "50% hire a pro" estimate externally; find an age-adjusted AI-adoption figure.
12. Team background sentences and optional headshots.
13. Moderated user-testing notes; Vercel Analytics numbers if wanted.

---

## Follow-ups outside this update (files intentionally not edited)

- **`pitch/rehearsal-script.md`** and **`pitch/investor-qa.md`** — **synced 2026-11-30** (the stale lines listed here earlier are fixed). The script's Slides 2, 3 and 8 now cover scanning, ZIP-code pricing, reminders, "30 merged pull requests", the "Our ask" line and the new tagline. Each slide stays within a few words of its approved length, so the 7:30 timing holds. The demo prep steps and checklist now include entering a ZIP code and installing the fonts. Q&A line 251 now says 30 merged PRs.
- **`pitch/demo-preparation.md`**: still needs "enter a ZIP code before running the comparison" added to its Section 2 steps. It's covered in the rehearsal script's demo prep, but not yet in this file.
- **App code (not touched):** the Plans page / Proof Log mismatch above.
- **PPTX generator:** `generate.mjs` lives in the session scratchpad, not the repo. If the team wants to rebuild the PowerPoint later, it should be copied into `pitch/` first.
