# homi — Investor Pitch Plan (7:30 content, 8-minute slot)

**ENTP 4332 — Session 11 deck sprint, Step 3.** Status: **DRAFT, for approval.** No slides have been built, no application files were changed, nothing has been committed or pushed. This revision tightens the narrative, replaces every market-sizing and unit-economics figure with a verified or clearly-labeled-as-unverified version, and cuts planned speaking time to 7:30 with an explicit 30-second buffer inside the 8-minute slot.

## Sources used

- Discovery Report — `pitch/Discovery Report- Homi.pdf`
- `pitch/market-size.md` — this session's from-scratch verification of every household count, price, and percentage in the market-sizing math (Census/FRED, Pew Research, Clever Real Estate, Angi, Thumbtack, HomeZada, NAHB — see that file for full source/date/methodology detail)
- `prd.md` on branch `docs-prd` (open [PR #25](https://github.com/shamimallu/Quote-Checker-ENTP-4332-/pull/25), **not yet merged to main**)
- `CLAUDE.md`, `DESIGN.md`, `src/app/globals.css` (brand tokens, stack, live Stripe pricing, Gemini limits)
- `src/lib/sections.ts`, `src/lib/job-alerts.ts`, `src/lib/quote-types.ts`, `src/lib/warranty-types.ts`, `src/app/page.tsx`
- Published, dated pricing pages checked this session for unit-economics inputs: Google's Gemini API pricing (ai.google.dev), Supabase pricing (supabase.com/pricing), Stripe pricing (stripe.com/pricing), Anthropic's Claude API pricing (platform.claude.com) — see Slide 7 for what was and wasn't confirmed
- `git shortlog -sne --all` and `gh pr list --state all` (team contributions)

---

## The narrative — homi as a homeowner-first repair management platform

**Positioning statement (carries through every slide):** homi is a homeowner-first repair management platform that helps homeowners **evaluate, manage, and protect** their repair investments — before they sign, while the work is underway, and after it's done.

**One paragraph, all 8 slides:** Homeowners sign repair quotes without the information a contractor has, and the best-verified data available says it costs them — over half who hire a contractor go over budget (Slide 1). homi exists for the three moments that decision actually touches: *evaluate* a quote before signing, *manage* the job while it's underway, *protect* what's owed for as long as the house is owned (Slide 2). That's newly possible now because the housing stock itself is aging and AI can finally read a messy quote PDF reliably (Slide 3). Sized bottom-up from real, Census-verified household counts at homi's actual live price, the opportunity is large even before any unproven growth assumptions (Slide 4). Today, no single reviewed competitor combines quote comparison with the rest of the job, and homi doesn't take contractor lead fees — a real, present difference, separate from the longer-term defensibility that's still just a hypothesis (Slide 5). The product already works — it gets shown, not just described (Slide 6). It's free to evaluate a quote and paid to manage and protect the job, with unit economics now checked against real infrastructure and payment costs, not left as a bare assumption (Slide 7). A team that already shipped this is the reason to believe the rest gets built (Slide 8).

---

## Shared visual system (unchanged — preserved exactly from the prior draft)

- **Background:** Espresso `#28190E` full-bleed on every slide. No light slides.
- **Surfaces/cards:** Mocha `#403027`, 0.75rem rounded corners, 1px Mocha/Cedar border — matches the app's own `--radius`.
- **Headlines:** DM Serif Display, Warm Cream `#F0E5D5`, large, short.
- **Body/labels:** Gabarito, Taupe `#A99683` for secondary text.
- **Accent line/divider:** thin Cedar `#7A543D` or Champagne `#D6BFA5` hairline, matching the homepage's own wordmark divider.
- **Status color meanings carry over exactly:** Sage `#829078` = verified/validated/live-today, Antique Gold `#B79A65` = caution/unvalidated/assumption, Terracotta Red `#B86B62` = risk/missing/not-found. Used consistently across Slides 1, 4, 5, and 7 wherever something is marked verified vs. assumed.
- **Icons:** the app's own `SectionIcon` shapes (quote / folder / shield / camera) — never a different icon set.
- **Photography:** natural, warm residential/architectural photography only (same register as `public/photos`) — no stock "AI/tech" imagery.
- **Product shots:** real screenshots of the running app. **GAP: none exist yet** — capture from `npm run dev` before building slides.
- **Build format:** every slide's text, chart, and table stays a live, editable object — never a flattened image.

---

## Slide-by-slide plan

### Slide 1 — Purpose + Problem
**Headline:** "Homeowners sign repair quotes blind. homi reads them first."
**Purpose:** establish who hurts and how much, leading only with figures independently verified this session.

**On-slide content (minimal text):**
- homi — your home, organized.
- Of homeowners who hire a contractor: **53% go over budget. 46% face significant delays.**
- The problem, in three words: **price opacity · scope gaps · term risk.**
- Today: no checklist, no price benchmark, no line-by-line comparison.

**Supporting evidence:** Clever Real Estate's 2024 survey of 1,000 U.S. homeowners — Discovery Report p. 1, **verified this session** (`pitch/market-size.md`) against the original Clever Real Estate study and secondary press coverage: the contractor-hired subgroup shows ≈53% over budget and 46% significant delays, matching the Discovery Report almost exactly.

**Visual:** full-bleed warm interior/exterior residential photo under an Espresso gradient overlay; headline in DM Serif Display, Warm Cream; "53%" as a single large Champagne pull-quote, not a chart.

**Speaker notes (draft):** "Before we talk about homi, two verified numbers: over half of homeowners who hire a contractor end up over budget, and nearly half face a significant delay. That's not a labor-shortage problem or a bad-contractor problem — it's an information problem. homi exists for the moment the homeowner signs a quote they can't actually evaluate."

**Estimated time:** 60s

**GAP:** the Discovery Report's three other stats on this topic (38% unplanned repairs, 39% "cut corners," 22% hard to find a reliable contractor) were **not independently re-confirmed** this session — only 53%/46% were directly corroborated against a public source. They're held back from the slide and speaker notes for that reason; see `pitch/market-size.md` for the full verification log and what to check before reinstating them.

---

### Slide 2 — Solution
**Headline:** "Before you sign. While it's underway. After it's done."
**Purpose:** position homi explicitly as a homeowner-first repair management platform spanning the full lifecycle — evaluate, manage, protect — not three separate tools.

**On-slide content:**
- **Before — Quote Checker:** evaluate competing quotes before you sign.
- **During — Job Files:** manage the job; catch deposit, permit, and warranty risk as it happens.
- **After — Warranty Vault:** protect what you're owed, for as long as you own the house.
- One continuous record — not three separate apps.

**Supporting evidence:** `prd.md` (docs-prd branch) — the three "Done means" feature definitions; `src/lib/job-alerts.ts` (six automatic, no-AI alerts); `src/lib/warranty-types.ts` (`ENDING_SOON_DAYS = 60`; a warranty stays searchable after its linked job is deleted).

**Visual:** three rounded Mocha cards in a row, each with its real `SectionIcon` (quote/folder/shield), labeled Before/During/After along a single thin Champagne arrow; card order matches the home page's own section order.

**Speaker notes (draft):** "This isn't three apps — it's one record of the job that gets more useful at each stage. The same quote data that flagged a problem before signing becomes the baseline Job Files checks against after you hire, and the warranty terms it pulled out live in the Vault for as long as you own the house. Evaluate, manage, protect — one house, one file."

**Estimated time:** 45s

**GAP:** Proof Log is a real, shipped, free feature (`src/lib/sections.ts`) but isn't one of the PRD's three named core features — kept out of this slide to protect the before/during/after message; shows up in the live demo instead.

---

### Slide 3 — Why Now
**Headline:** "The housing stock got older. AI finally caught up to reading a quote."
**Purpose:** answer "why now," using only the timing claims that survived verification.

**On-slide content:**
- The median U.S. home is now **42 years old** — the oldest it's ever been.
- Skilled-labor shortages mean fewer bids and less homeowner leverage.
- AI can now reliably turn a messy contractor PDF into structured line items — the missing piece, and it already works in homi.

**Supporting evidence:** median home age, **verified and corrected this session** — NAHB's Eye on Housing analysis of 2024 American Community Survey data (reported via Hardware Retailing, ~March 25, 2026): the median age of a U.S. owner-occupied *home* is 42, up from 31 in 2005. (The Discovery Report, p. 1, had misattributed this as the median *homeowner's* age — corrected here; see `pitch/market-size.md`.) `CLAUDE.md` stack section — `src/app/api/extract-quote` and `src/app/api/compare-quotes` are real, working routes today.

**Visual:** three small icons (aging house / labor-shortage figure / chat bubble) converging into the homi wordmark; Sage accent at the convergence point.

**Speaker notes (draft):** "Two things changed: the housing stock itself got older — the median American home just turned 42 — and AI got good enough to actually read a quote PDF and get the line items right. homi only works because of that second thing, and it's genuinely new."

**Estimated time:** 45s

**GAP:** the Discovery Report's "47% of owners say mortgage rates push them to improve their current home" (p. 1) **was not found in any source checked this session** — the closest real figures measure a different thing (homeowners *staying put*, or *prospective buyers* citing rates as a barrier). Dropped from this slide until the original source can be produced; see `pitch/market-size.md` for what was found instead.

---

### Slide 4 — Market Size
**Headline:** "A multi-billion-dollar reachable market, even before any growth assumption."
**Purpose:** ground the opportunity in Census-verified household counts at homi's real price — and be upfront that the 3-year capture rate is a scenario, not a forecast.

**On-slide content (funnel, both plans shown):**
- **TAM** — 86.99M U.S. owner-occupied households → **$6.96B/yr** (at $80/yr) to **$8.35B/yr** (at $8/mo).
- **SAM** — 14.8M households (hire a $1,000+ pro annually, and are "AI-ready") → **$1.18B/yr** to **$1.42B/yr**.
- **SOM (3-year, scenario range)** — conservative 0.25% (37K households, ≈$3M) · base 1% (148K households, ≈$12–14M) · optimistic 3% (444K households, ≈$35–43M).

**Supporting evidence:** `pitch/market-size.md` — full verification trail. Household counts: U.S. Census Bureau HVS, Q2 2026 (86,985,000 owner-occupied units, matches within rounding — **VERIFIED**). AI-readiness filter: Pew Research Center, June 25, 2025 (34% of U.S. adults have used ChatGPT — **VERIFIED as a fact, but flagged as a weak proxy for this specific population**, since ChatGPT use skews younger while homeownership skews older). SAM's "half of households hire a $1,000+ pro annually" is the team's own stated estimate, unsourced externally.

**Visual:** vertical funnel, Mocha (TAM) narrowing to Cedar (SAM) to three Champagne SOM bars side by side (conservative/base/optimistic); each bar labeled with both price scenarios; SOM in large DM Serif Display.

**Speaker notes (draft):** "We size this from real households at our real price, not total repair spending. Even restricted to the slice that already hires professionals and has tried an AI tool, that's $1.2 to $1.4 billion a year. At a conservative 3-year capture rate, that's still $3 million; at the rate we originally modeled, $12 to $14 million. We're showing you the range because we don't yet have evidence for a single capture number."

**Estimated time:** 60s

**GAP:** the 1%-base-case capture rate has no independent benchmark behind it (no comparable vertical consumer-app penetration data was found) — presented here as a labeled scenario rather than a single forecast. The 50%-of-households "hire a pro" assumption is the team's own estimate, not externally sourced. Full detail in `pitch/market-size.md`.

---

### Slide 5 — Competition and Defensibility
**Headline:** "The quote tools stop at the quote. homi doesn't."
**Purpose:** name the real alternatives accurately — without claiming something about a competitor that isn't actually supported — and separate what's true about homi's position today from what's still an unproven, longer-term moat.

**On-slide content, split into two clearly separate sections:**

**What's true today (Sage):**
- No reviewed competitor combines quote comparison with managing the job afterward: Thumbtack/Angi match homeowners to pros but don't compare quotes; HomeZada tracks maintenance and warranties but doesn't compare quotes; QuoteChecker.ai compares quotes but stops there. homi is the only one reviewed doing both.
- Thumbtack and Angi are lead-generation businesses, paid by the contractor side of the match. homi is paid by the homeowner only, with no contractor lead fees.

**Potential long-term defensibility — unproven (Antique Gold):**
- Switching costs (repair history lives in homi)
- Data advantage (better comparisons as more quotes are seen — needs scale homi doesn't have yet)
- Trust from independence (not paid by contractors)
- Each has a named test, none of which has run yet: repeat use on a second job, suggestion-acceptance rate, 90-day retention.

**Supporting evidence:** Discovery Report pp. 6–7 (Thumbtack 300K+ pros/"$600B industry"/lead-gen model — **Thumbtack's own stated figures, not independently corroborated by a third party**; Angi's 2026 pulse survey, 43% over-estimate — **corroborated by one secondary source, Angi's own release not directly accessed**; HomeZada maintenance/warranty tracking, no quote comparison; QuoteChecker.ai quote-analysis-only scope); p. 7's own framing that the moat is "a hypothesis, not a given advantage."

**Visual:** two-section card layout — a Sage-bordered "today" card above an Antique-Gold-bordered "unproven" card, each with its own short list; no single blanket claim spanning every competitor in one sentence.

**Speaker notes (draft):** "We're not going to tell you we've out-built everyone — we're going to tell you exactly where the actual gap is. Nobody we found combines comparing quotes with managing what happens after you hire one, and the companies that do send you a contractor get paid when that contractor wins. That's today. The deeper moat — switching costs, data, trust — is a real hypothesis, but it's still just that: a hypothesis, with a test attached to each piece and none of those tests run yet."

**Estimated time:** 60s

**GAP:** this grid is new synthesis built from the Discovery Report's existing prose (pp. 6–7), not a literal table that already existed — confirm each cell's wording against the source paragraphs before finalizing. HomeZada's exact current price needs confirming directly on its own pricing page before being quoted (see `pitch/market-size.md`).

---

### Slide 6 — Product Demo
**Headline:** "Watch homi catch what the homeowner would have missed."
**Purpose:** prove the product works live, following the same before/during/after structure as Slide 2, in under 90 seconds.

**Suggested demo sequence (90s total):**
1. **(10s)** homi home page — wordmark, tagline "Your home, organized," four sections.
2. **(35s) Before —** Quote Checker: a job with two contractor quotes already uploaded → the saved AI comparison: one missing line item, one overpriced item, a plain-English deposit/warranty note, and the summary.
3. **(25s) During —** Job Files: the same job, now marked "Hired" → a live, rules-based alert fires, e.g. **"Deposit is over 30% of the quote"** or **"No permit recorded"** (exact copy from `src/lib/job-alerts.ts`).
4. **(20s) After —** Warranty Vault: a saved warranty card showing its computed status badge (active / ending soon / expired).

**Supporting evidence:** `src/lib/job-alerts.ts` (six real, no-AI alerts); `src/lib/warranty-types.ts` (`ENDING_SOON_DAYS = 60`); `src/app/api/extract-quote`, `src/app/api/compare-quotes`, `src/components/QuoteComparison.tsx`; `src/lib/quote-types.ts` (`SavedComparison` — the comparison is saved, so the demo isn't waiting on a live AI call).

**Visual:** no slide decoration beyond a thin Champagne frame around the live browser window; the backup recording, if needed, plays inside the same frame.

**Speaker notes (draft):** "I'm going to show you the actual app, not screenshots. Two quotes for the same water heater job — watch what homi catches before you'd sign, while the job is underway, and after it's done." *(narrate each step as it happens)*

**Estimated time:** 90s

**GAP (high priority, unchanged from prior draft):**
- No backup recording exists yet. Placeholder: `pitch/demo-backup.mp4` (**not created**).
- No product screenshots exist yet for any static fallback.
- **Demo risk:** Gemini's free tier is rate-limited to about 5 requests/minute (`CLAUDE.md`) — pre-run the comparison on the demo job before going on stage so the saved result is already there; don't rely on a live AI call during the pitch.
- Need a seeded demo account/job prepared in advance — none currently exists.

---

### Slide 7 — Business Model
**Headline:** "Free to evaluate. Paid to manage and protect — and now checked against real costs."
**Purpose:** show how homi makes money, with the unit economics checked against actual, dated infrastructure and payment pricing instead of left as a bare assumption.

**On-slide content, three labeled sections:**

**Live today (Sage):**
- Free: Quote Checker, Proof Log. Premium ($8/mo or $80/yr): Job Files, Warranty Vault — live via Stripe Checkout (`CLAUDE.md`; `scripts/setup-stripe.mjs`).

**Lifetime value — mechanically recalculated on the real price (Antique Gold — still a projection):**
- Annual plan: $80 × 75% margin × 3-yr life = **$180 lifetime gross profit**.
- Monthly plan: $96/yr × 75% × 3-yr life = **$216 lifetime gross profit**.
- CAC target: Discovery Report's own **<$45** (unchanged — a spending goal, not derived from price) → implied **4:1 to 4.8:1 LTV:CAC**.
- **Every input here — the 75% margin, the 3-year life, the <$45 CAC — remains unvalidated. Zero paying customers exist today.**

**Known real costs, checked this session (Terracotta Red where a number is genuinely uncertain):**
- **Payments:** Stripe's standard U.S. rate is 2.9% + $0.30/transaction (verified, stripe.com/pricing). On the $80/yr annual plan billed once: ≈$2.62/year. On the $8/mo plan billed 12×: ≈$6.38/year — **billing annually costs less in payment fees alone**, a real reason to push customers toward the annual plan.
- **AI inference:** Gemini's free tier is what the app runs on today — $0 marginal cost, but rate-limited (~5 req/min, plus an unspecified daily cap per `CLAUDE.md`) and explicitly **not assumed to hold at scale**. At Gemini's published paid Flash-tier rate (≈$0.75/$3.75 per million input/output tokens through year-end 2026, ai.google.dev), a single quote comparison (illustratively estimated at ~5,000 input / ~1,000 output tokens — **not a measured figure, since no real usage data exists**) would cost well under a cent. **`GAP`: the Ask Gemini chat feature resends conversation history each turn and has no usage data at all — it's the single biggest unmodeled inference-cost risk, not the one-off Quote Checker comparison.**
- **Hosting/database:** Supabase Pro starts at $25/month (supabase.com/pricing), which is mostly a **fixed** cost, not a per-customer variable one — it doesn't scale cleanly into a per-customer COGS figure the way Stripe fees do.
- **If the team ever switches the live AI provider back to Claude** (the code supports both — `@anthropic-ai/sdk` is the default, Gemini requires explicitly setting `AI_PROVIDER=gemini`): third-party-reported Claude pricing (not confirmed against Anthropic's own page this session) runs roughly 2–10× Gemini's paid rate depending on model — directionally confirms why the team chose Gemini to avoid that cost (`CLAUDE.md`: "the group chose not to pay for the Claude API").

**The honest margin caveat (new finding, not in the prior draft):** Stripe fees and a per-use Gemini cost are both genuinely small relative to $80–$96/year revenue — well inside a 75% margin on their own. But Supabase's $25+/month is a **fixed** cost today, and homi has close to zero paying customers. At near-zero scale, fixed infrastructure cost alone could exceed total revenue, making the 75% margin assumption **only plausible once there's enough customer volume to amortize it** — a threshold homi hasn't reached. This is a timing caveat about the margin assumption, not a rejection of it.

**Supporting evidence:** Discovery Report pp. 8–10 (freemium rationale, Appendix A formula); `CLAUDE.md` (live Stripe pricing, Gemini free-tier/no-fallback policy); Stripe, Supabase, Google Gemini API, and (for the comparison) Anthropic Claude pricing pages, checked this session — see inline citations above for what was directly confirmed vs. third-party-reported.

**Visual:** three stacked sections — Sage "live today," Antique Gold "lifetime value projection," and a new small Terracotta Red/Sage mixed "known real costs" strip along the bottom with the Stripe/Gemini/Supabase figures as tiny labeled ticks, not a 3D chart.

**Speaker notes (draft):** "The product already charges real money through Stripe. Running our own model on the real price instead of our placeholder, lifetime value goes up, not down. We also went and checked what this actually costs to run — payment fees are a few dollars a year, AI inference is fractions of a cent per use at today's published rates. The real risk to this margin isn't inference cost, it's that we don't have enough customers yet to cover our fixed hosting bill — and we're telling you that directly instead of hiding it."

**Estimated time:** 45s

**GAP:** AI inference cost per use is an illustrative estimate with no real usage data behind it (zero customers); Ask Gemini chat cost is entirely unmodeled; Claude's exact current pricing wasn't confirmed against Anthropic's own page, only third-party reports.

---

### Slide 8 — Team + Closing
**Headline:** "Four builders, 26 pull requests, a product that already works."
**Purpose:** establish credibility through what the team has actually shipped, then close on next steps — no funding ask.

**On-slide content (contribution tags, each backed by git/PR history, nothing invented):**
- **Shami Mallu** — landing page & navigation, Supabase auth (Google sign-in), jobs database, Gemini integration & reliability fixes, Vercel Analytics, Job Files.
- **Annia Correa** — Quote Checker (AI read + compare), Proof Log, homi PRD.
- **Osandi Vihansa Kahandawala** — Warranty Vault, Gemini-powered quote reading, Job Files & Warranty Vault document scanning.
- **Brightlyn Victor** — Supabase database & login, sidebar navigation, Stripe Premium plans & checkout.

**Closing — next milestones (no funding request):**
1. Merge the PRD (PR #25) into `main`.
2. Run real customer interviews against the five hypotheses from the Discovery Report.
3. Confirm the three P0 items from `pitch/market-size.md` (SOM scenario range, median-home-age fix, dropped 47% stat) are reflected everywhere the deck repeats them.
4. Record the backup demo and capture real product screenshots.

**Supporting evidence:** `git shortlog -sne --all` and `gh pr list --state all` (PR #1–26, authors and titles).

**Visual:** four small circular initials (Warm Cream on Mocha) in a row, each with a 3–4 word contribution tag in Taupe underneath; milestone list as a simple numbered list with thin Cedar dividers, no dollar figures or funding language anywhere.

**Speaker notes (draft):** "This isn't a mockup team — four of us shipped the app you just watched. What's left isn't 'can we build it,' it's proving the business assumptions we've been upfront about tonight."

**Estimated time:** 45s

**GAP:** commit/PR history shows *what* each person built, not *why* they're suited to build it — each teammate should add one true sentence about relevant background to fully answer that part of the prompt.

---

## Timing budget (7:30 of content, 30-second buffer, 8:00 slot)

| Slide | Time |
|---|---|
| 1 — Purpose + Problem | 0:60 |
| 2 — Solution | 0:45 |
| 3 — Why Now | 0:45 |
| 4 — Market Size | 0:60 |
| 5 — Competition & Defensibility | 0:60 |
| 6 — Product Demo | 1:30 |
| 7 — Business Model | 0:45 |
| 8 — Team + Closing | 0:45 |
| **Content subtotal** | **7:30** |
| **Buffer (unallocated — stumbles, transitions, a question mid-demo)** | **0:30** |
| **Total slot** | **8:00** |

The demo (Slide 6) is still the most likely slide to run long in rehearsal — the buffer exists mainly for it.

---

## Appendix plan (detailed backup material, not part of the 7:30 content)

- **A1 — Full competitor matrix:** the literal table version of Slide 5, with full detail from Discovery Report pp. 6–7, each claim labeled by its verification status from this session.
- **A2 — Synthetic customer interviews:** all six personas and the five hypotheses, carrying forward the Discovery Report's own disclosure: **"SYNTHETIC AI-GENERATED INTERVIEW — not a real customer."** Never presented as real customer evidence.
- **A3 — Market sizing detail:** `pitch/market-size.md` in full — every household count, price, and percentage with its original source, publication date, and methodology, plus the full verification log for every supporting "why now" stat.
- **A4 — Unit economics worksheet:** Discovery Report Appendix A (p. 10) alongside the recalculated $180/$216 version (Slide 7) and the Stripe/Gemini/Supabase cost findings, side by side so reviewers can see the original model, the price correction, and the cost check in one place.
- **A5 — Technical evidence:** Supabase row-level security model, Stripe-as-source-of-truth for Premium (no webhooks), Gemini free-tier behavior and lack of a paid fallback (`CLAUDE.md`).
- **A6 — Team contribution detail:** the full PR list (`gh pr list --state all`) with links.
- **A7 — Backup demo recording:** `pitch/demo-backup.mp4` (placeholder — not yet recorded).
- **A8 — Known gaps, stated rather than hidden:** Session 10 panel feedback (not located), moderated user-testing notes (none exist), product analytics (Vercel Analytics wired up, no numbers pulled), real customer interviews (zero conducted).

---

## Prioritized gap list (before the final presentation)

**P0 — blocks accuracy of what's on-slide:**
1. Fix the median-home-age attribution (Slide 3: it's the house's age, not the homeowner's) and drop the unverified "47%" mortgage-rate stat until its source is found.
2. Replace any remaining single "148,000 households / 1%" SOM claim with the conservative/base/optimistic range — the 1% figure has no independent benchmark behind it.
3. Either merge PR #25 (`prd.md`) into `main` before presenting, or say "pending merge" out loud rather than treating it as already done.
4. Pre-seed the Quote Checker demo comparison before going on stage — Gemini's free-tier rate limit makes a live, un-rehearsed AI call on Slide 6 a real failure risk.

**P1 — strengthens credibility, not currently fatal:**
5. Record the backup demo video (`pitch/demo-backup.mp4`) and capture real product screenshots — neither exists yet.
6. Confirm HomeZada's current live price directly before Slide 5 is finalized (sources disagree: $79–$189/yr depending on tier and page).
7. Build the literal competitor matrix table (Appendix A1) from the existing Discovery Report prose.
8. Run at least a few real customer interviews against the five synthetic hypotheses — the Discovery Report itself calls these "definitely necessary."
9. Pull the original Clever Real Estate dataset to confirm the 38%/39%/22% figures that were held back from Slide 1.

**P2 — worth doing if time allows:**
10. Find or commission a source for "half of households hire a $1,000+ pro each year" (currently the team's own unsourced estimate).
11. Find an age-adjusted AI-adoption figure to replace the blanket 34%-of-all-adults ChatGPT stat, since homeowners skew older than Pew's general sample.
12. Locate Session 10 panel feedback, or confirm it doesn't exist and say so plainly.
13. Moderated user-testing notes — none exist; decide if there's time to run even one session.
14. Pull real Vercel Analytics numbers if the team wants a traction callout (optional).
15. One true sentence per teammate on relevant background, to fully answer Slide 8's "why is this team capable" prompt beyond commit history alone.
