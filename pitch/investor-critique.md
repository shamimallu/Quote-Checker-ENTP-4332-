# homi — Investor Critique (Step 5)

Written as an experienced early-stage (pre-seed/seed) investor reviewing the Step 4 deck (`pitch/deck.html` / `pitch/homi-pitch-deck.pptx`) cold, the way a partner would in a first meeting. This is the rationale behind the Step 5 revisions — each section below maps to what changed.

---

## Problem clarity — **Good bones, slightly overclaimed**

The 53%/46% stats land well and are properly sourced. But the deck's own three-word framing ("price opacity · scope gaps · term risk") reads as if it's claiming to be *the* explanation for those numbers — it isn't. Cost overruns and delays on a repair job have plenty of causes the deck never measured (weather, permitting, change orders, contractor scheduling). Claiming credit for solving "the" cause of a stat you're also using to justify your existence is the kind of overreach that gets a founder's numbers picked apart live. **Fix:** state the stats as context, and the three-word framing as *the slice homi addresses* — not the whole explanation.

Separately, Slide 1 as built introduces homi through its first feature ("homi reads them first") rather than the company. An investor wants to know what you're building as a *business* before the first feature demo. **Fix:** lead with the platform positioning, feature second.

## Customer demand — **Asserted, not demonstrated**

The only demand evidence in the deck is six synthetic, AI-generated interviews — clearly disclosed as such, which is the right call, but it means the deck currently has **zero real customer evidence**. That's fine for a class pitch at this stage, but it should never be allowed to blur into something that reads as validated demand. The existing disclosure banners are good; the discipline that matters most going forward is not letting a future, cleaned-up version of this deck quietly drop the word "synthetic."

## Market opportunity — **Numbers are fine, presentation overloads the slide**

The underlying math is honest and now verified (Census household counts, Pew's ChatGPT stat correctly caveated as a weak proxy). The problem is presentation, not substance: Slide 4 currently shows TAM, SAM, *and* three SOM scenarios simultaneously, with no distinction drawn between "a number from the Census" and "a number we estimated ourselves." An investor skimming this in eight seconds sees seven numbers of equal visual weight and reasonably assumes they're equally solid. They are not. **Fix:** verified counts visually separated from estimated filters; the three-scenario SOM detail belongs in the appendix, not fighting for attention on the slide that's supposed to make one clean point. The slide is also missing the two things a market-size slide needs beyond the math: *who's the first customer* and *how do you reach them*. Thumbtack's TAM slide means nothing without a beachhead.

## Competitive differentiation — **The real differentiator is buried under competitor trivia**

"No lead fees" and "the only one doing both quote comparison and job lifecycle" are genuinely good, honest differentiators — and they're currently sharing visual space with a comparison table that spends more pixels on Thumbtack's self-reported industry size than on homi's own position. Qualify the competitor claims (they're the companies' own numbers, not independently verified) and give homi's three-part positioning — homeowner-first, full lifecycle, no lead fees — the lead billing it deserves.

## Product functionality — **Strong, once the demo stops overpromising**

The Quote Checker → Job Files → Warranty Vault flow is the best part of this pitch — it's real, it's shipped, and the alert copy is pulled verbatim from the codebase. One factual problem worth flagging: Slide 2's claim that warranty terms extracted by Quote Checker "live in the Vault" overstates what the code actually does. `src/lib/job-baseline.ts` copies the quote's warranty text onto the *job* (as `baselineWarrantyTerms`, used only by the Job Files alert) — it does **not** create a Warranty Vault entry. The Vault is a separate, manually-created record. That's a meaningful distinction for an investor who will ask "wait, is that automatic?" and deserves an honest answer. **Fix in Slide 2.**

The bigger issue is Slide 6: three mockup images are doing a job only a live demo or a real screenshot should do. They're clearly labeled, which is correct, but the slide's framing ("watch homi catch...") still reads as if the viewer is watching the product. An investor who later learns those were mockups won't just discount that slide — they'll re-read the rest of the deck with more suspicion. **Fix:** the slide should say, in plain on-slide language, that these are placeholders pending real screenshots, not bury that fact in a footnote.

## Customer acquisition — **Absent**

Nowhere in the current deck does homi name a first customer segment or a channel to reach them. The Discovery Report itself gestures at this ("growth will mostly come from referrals... real estate agents and home inspection professionals," p.2) — that's sourceable and should be on the market-size slide, explicitly labeled as a proposal, not a result.

## Revenue model — **Price is correct but visually an afterthought**

$8/month and $80/year are homi's actual, live, working price — that is a real asset most pre-seed decks don't have (a working Stripe integration, not a slide of assumptions). The current deck buries that behind a wall of Stripe-fee and Gemini-token-cost text. Lead with the price in big type; put the infrastructure-cost math where it belongs, in the appendix.

## Retention — **Implicitly assumed, never argued**

The deck assumes a 3-year customer life without ever explaining *why* someone would keep paying in year two. Nothing currently on the business-model slide addresses the honest renewal argument (repair history compounds, warranties accumulate, the next project is coming). Say the argument out loud, and say — in the same breath — that retention is a hypothesis to be tested, not a fact.

## Unit economics — **Honest, but the chart contradicts the text**

The $180–$216 range is correctly derived and correctly disclosed as unvalidated. One real bug: Slide 7's bar chart in the PowerPoint version plots a single midpoint value (198) as its data label, which visually contradicts the adjacent text showing a range. A chart that silently picks a point estimate while the text says "range" is exactly the kind of inconsistency a sharp investor catches instantly. **Fixed** in this revision — the chart no longer prints a single number; the range is the only number shown.

## Defensibility — **Correctly hedged, but it's the first thing people read instead of the last**

"Hypothesis, not a given advantage" is the right level of honesty — keep it. It just doesn't need to be half the slide. Say it once, clearly, and put the three named tests in the appendix where a careful reader will find them.

## Team execution — **The strongest, most underused asset in the deck**

Four people with real, verifiable PRs building a working product with real users-to-be is a genuinely rare thing to walk into a pitch with — most teams at this stage have a deck and no product. The milestone list currently reads like a class syllabus ("merge the PRD," "confirm the gap list") instead of a venture roadmap. **Fix:** replace with real next steps investors recognize — customer validation, a pilot, willingness-to-pay testing, retention testing.

---

## Net assessment

homi's actual asset — a working product with real, shippable features, used by a team that already proved it can execute — is stronger than the deck currently lets it look. The fixes above are not about making the numbers prettier; they're about making the deck as honest and as confident as the product underneath it already is.
