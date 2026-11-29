# homi — Verified Bottom-Up Market Sizing

Step 3 deliverable (Part 2). This replaces the Discovery Report's market-sizing section (p. 2) with each household count traced to its original public source, and applies the professor's required formula throughout:

> **Number of reachable customers × monthly subscription price × 12 months**

homi's live price is **$8/month or $80/year** (`CLAUDE.md`; `scripts/setup-stripe.mjs` lookup keys `homi_premium_monthly` / `homi_premium_yearly`), not the Discovery Report's placeholder $60/year — every calculation below is run both ways, since the two plans aren't the same effective monthly rate ($80/yr ≈ $6.67/mo).

---

## 1. TAM — every U.S. owner-occupied household

**Customer count: 86,990,000 households.**

- **Original public source:** U.S. Census Bureau, *Housing Vacancies and Homeownership (HVS)* survey — the "Housing Inventory Estimate: Owner Occupied Housing Units in the United States" series.
- **Publication date verified:** the Q2 2026 release (published July 28, 2026) reports **86,985,000** owner-occupied housing units — matches the Discovery Report's 86.99M figure within rounding. **VERIFIED.**
- **Methodology:** HVS estimates occupied/vacant housing units quarterly from Current Population Survey/Housing Vacancy Survey sample data; "owner-occupied" is a defined HVS category that excludes renter-occupied and vacant units.
- Note: Census revises these figures between releases (an earlier snapshot put the 2025 annual figure at 86,713,000) — use whichever release is most current when the deck is finalized, and cite the release date on the slide.

**TAM calculation (professor's formula, both scenarios):**

| Price plan | Formula | Annual revenue ceiling |
|---|---|---|
| $8/month | 86,990,000 × $8 × 12 | **$8,350,080,000 ≈ $8.35B** |
| $80/year | 86,990,000 × $80 | **$6,959,200,000 ≈ $6.96B** |

This is a ceiling — "every owner-occupied household in the U.S. buys homi" — not a target. It should be presented as a boundary on the opportunity, not as a number homi is pursuing.

---

## 2. SAM — the realistically reachable slice of that

The Discovery Report narrows TAM in two steps. Each is verified separately:

**Step 1 — "about half of households hire a professional for a $1,000+ job each year":**
`GAP:` **unsourced.** The Discovery Report itself introduces this with "We estimate" (p. 2) — it is the team's own planning assumption, not an external citation. No published study was found in this pass that measures "share of U.S. homeowners who hire a $1,000+ professional job annually." Before the final deck, either find a citable source for this rate or keep it labeled on-slide as an internal estimate, not a fact.

**Step 2 — "34% of U.S. adults have used ChatGPT," used as an "AI-readiness" filter:**
- **Original source, verified:** Pew Research Center, published June 25, 2025, "34% of U.S. adults have used ChatGPT, about double the share in 2023." Survey of 5,123 U.S. adults fielded Feb. 24–Mar. 2, 2025. **VERIFIED — the 34% figure is accurate and current as of the Discovery Report's writing.**
- **Critical evaluation of this proxy (explicitly requested):** this is a **weak proxy** for homi specifically, for two compounding reasons:
  1. It measures *having tried ChatGPT at least once*, not *trusting an AI tool with a home-repair financial decision* — a much lower bar than what homi needs from a user.
  2. More importantly, **ChatGPT usage and homeownership skew in opposite directions by age.** Pew's own breakdown shows usage falling sharply with age — 58% of adults under 30 have used it, vs. 41% (30–49), 25% (50–64), and just 10% of adults 65+ — while homeowners skew *older* than the general adult population Pew surveyed. Applying the blanket 34% adult-population rate to a homeowner-only population likely **overstates** true AI-readiness among the people homi actually sells to.
  - `GAP:` no homeowner-specific or age-adjusted AI-adoption figure was found in this pass. Recommend searching for one, or explicitly re-deriving an age-weighted estimate from Pew's published age breakdown before using 34% as if it applied directly to homeowners.

**SAM arithmetic check:** 86,990,000 × 0.50 × 0.34 = 14,788,300 ≈ 14.8M households — this matches the Discovery Report's 14.8M, so **the arithmetic is correct**; only the two input percentages feeding it carry the caveats above.

**SAM calculation (both pricing scenarios):**

| Price plan | Formula | Annual revenue ceiling |
|---|---|---|
| $8/month | 14,788,300 × $8 × 12 | **$1,419,676,800 ≈ $1.42B** |
| $80/year | 14,788,300 × $80 | **$1,183,064,000 ≈ $1.18B** |

---

## 3. SOM — what homi could realistically capture in 3 years

The Discovery Report takes "1% of SAM over 3 years" as a given, yielding 148,000 households. Per the instruction **not to use an arbitrary market-capture percentage without justification**, this was checked for support:

- No comparable-company benchmark, cohort/channel-capacity model, or published case study was found to justify exactly 1% over exactly 3 years. It reads as a round-number planning target, not a derived figure.
- Searched for a usable analog (comparable vertical home-management consumer apps' early-year subscriber penetration — e.g., HomeZada) and found none: these companies don't publish subscriber counts.
- **`GAP:` the 1%-in-3-years figure is not independently justified.** Until the team has either (a) real partnership/channel data (e.g., a signed or in-progress deal with a specific number of home inspectors or real-estate agents and their referral volume) or (b) a defensible comparable, it should be presented as a **labeled scenario**, not a single forecast.

**This plan replaces the single 1% figure with a conservative/base/optimistic range**, so the deck doesn't present one unjustified number as if it were evidence:

| Scenario | % of SAM | Households (3-yr) |
|---|---|---|
| Conservative | 0.25% | 36,971 |
| **Base (Discovery Report's original figure)** | **1%** | **147,883** |
| Optimistic | 3% | 443,649 |

**SOM revenue, both pricing scenarios, all three cases:**

| Scenario | Households | @ $8/mo × 12 | @ $80/yr |
|---|---|---|---|
| Conservative (0.25%) | 36,971 | $3,549,216 ≈ **$3.5M** | $2,957,680 ≈ **$3.0M** |
| Base (1%) | 147,883 | $14,196,768 ≈ **$14.2M** | $11,830,640 ≈ **$11.8M** |
| Optimistic (3%) | 443,649 | $42,590,304 ≈ **$42.6M** | $35,491,920 ≈ **$35.5M** |

---

## Summary table

| Tier | Households | @ $8/mo (×12) | @ $80/yr |
|---|---|---|---|
| **TAM** | 86,990,000 | $8.35B | $6.96B |
| **SAM** | 14,788,300 | $1.42B | $1.18B |
| **SOM — conservative** | 36,971 | $3.5M | $3.0M |
| **SOM — base** | 147,883 | $14.2M | $11.8M |
| **SOM — optimistic** | 443,649 | $42.6M | $35.5M |

---

## Potential market revenue vs. actual/projected company revenue — explicit distinction

**Every number above is a ceiling on theoretical annual revenue if homi captured that many households at that price. None of it is actual, booked, or committed company revenue.** homi has zero paying customers today. These are addressable-market estimates meant to show the opportunity is large enough to be worth pursuing — they are not a revenue forecast, and should not be presented or defended as one.

---

## Supporting "why now" stats — verification log

These aren't part of the TAM/SAM/SOM formula, but they're the Discovery Report's supporting evidence for timing/problem urgency, and the same verification pass checked them:

| Claim (Discovery Report) | Verification result |
|---|---|
| "Median homeowners in the USA are around 42 years old" (p. 1) | **MISATTRIBUTED.** The real, verified stat is the median age of the *house*, not the homeowner: NAHB's Eye on Housing analysis of 2024 American Community Survey data (reported via Hardware Retailing, ~March 25, 2026) found the median age of a U.S. owner-occupied *home* is 42 years (up from 31 in 2005). No source was found for "the median homeowner is 42 years old" as a claim about people. **Fix before presenting** — and this correction actually strengthens the "aging housing stock → more repairs" argument, since it's now a direct, correctly-attributed fact rather than a misquoted one. |
| "47% of the owners mentioned the mortgage rates push them to improve their current home" (p. 1) | **NOT FOUND as stated.** Closest real figures: a Splitero survey finding 37–46% of mortgaged homeowners are staying in their current home specifically to avoid losing a low rate (a related but different claim — staying put isn't the same as choosing to renovate); and a Bank of America survey where 47% of *prospective buyers* (not current owners) cite elevated rates as a barrier to purchase. **This appears to be a citation/attribution error in the Discovery Report — do not use the "47%" figure as written until the original author can produce its actual source.** |
| "53% of those who hired a contractor went over budget, 46% had significant delays" (p. 1) | **VERIFIED**, closely matches Clever Real Estate's 2024 survey of 1,000 U.S. homeowners (contractor-hired subgroup: ≈53% over budget, 46% significant delays, vs. ≈42%/32% for DIYers). Safe to present as-is. |
| "38% needed unplanned repairs... 39% believed contractor cut corners... 22% found it hard to find a reliable contractor" (p. 1) | **Not independently re-confirmed in this pass** — only the 53%/46% figures were directly corroborated against a public source. `GAP:` pull the original Clever Real Estate dataset/article to confirm these three specific figures line-by-line before they go on a slide. Recommend leading with the two verified numbers (53%/46%) and keeping these three in speaker notes/appendix until confirmed. |
| Angi 2026: "43% of owners who recently hired a pro went over the original project estimates" (p. 6) | **Partially verified** via one secondary summary (KBB Online, Aug. 26, 2026) of Angi's State of Home Spending Pulse; Angi's own press release wasn't directly accessed in this pass. Reasonably reliable but single-sourced — note this if asked for the primary source. |
| Thumbtack: "300K+ service professionals," "$600B industry," "less than 10% online" (p. 6) | These are **Thumbtack's own stated figures** (from thumbtack.com/about), not independently corroborated by a third party in this pass. Present them as "Thumbtack's own estimate," not as a neutral third-party fact. |
| HomeZada: "$99 annually" (p. 6) | **Currently unreliable as a single number.** HomeZada's own pages show different prices depending on tier and page: consumer Premium at $99/yr *or* $15.95/mo, Deluxe at $189/yr, and an older (2022) post showing Premium at $79/yr — suggesting the price has changed over time. A separate "professional" $99 figure may be a one-time per-property fee, not an annual subscription. **Confirm the current live price directly on homezada.com/pricing before quoting a single number on Slide 5.** |

---

## Prioritized gaps from this market-sizing pass

1. **P0** — Fix the median-home-age attribution error (Slide 3) and drop/replace the unverified "47%" mortgage-rate stat (Slide 1 or 3, wherever it's used).
2. **P0** — Replace the single "148,000 households / 1%" SOM figure with the labeled conservative/base/optimistic range above, since 1% has no independent justification.
3. **P1** — Find or commission a source for "half of households hire a $1,000+ pro each year" (SAM step 1), or keep it explicitly labeled as the team's own estimate on-slide.
4. **P1** — Confirm HomeZada's current live price before Slide 5 is finalized.
5. **P2** — Pull the original Clever Real Estate dataset to confirm the 38%/39%/22% figures individually.
6. **P2** — If time allows, find an age-adjusted AI-adoption figure to replace the blanket 34% ChatGPT stat as the SAM "AI-readiness" filter.
