# homi — Investor Q&A Prep (Step 6)

20 questions a skeptical early-stage investor or entrepreneurship professor could ask in the 4–5 minute Q&A after homi's eight-minute pitch. Written from `pitch/deck.html`, `pitch/homi-pitch-deck.pptx`, `pitch/pitch-plan.md`, `pitch/market-size.md`, `pitch/investor-critique.md`, the Discovery Report, `CLAUDE.md`, and the actual codebase — nothing here is invented traction, revenue, or interviews.

**Ranked most-likely-to-be-asked first.** The five hardest to rehearse (flagged with ⚠️ below, and summarized at the end) are the ones where the honest answer admits a real, current gap — the goal isn't to spin them, it's to answer them calmly.

---

## 1. ⚠️ "Your discovery research is six AI-generated personas. What have you actually learned from a real homeowner?"

**Why they're asking:** This is the most obvious hole in the pitch, and it's the one the deck itself volunteers — an investor who read Appendix A2 will go straight here.

**Spoken answer (~25s):** "You're right to flag that — every one of those six interviews is a synthetic, AI-roleplayed persona, and we disclose that on every page of that research, not just in a footnote. We used them to generate five testable hypotheses, not to prove demand. Real customer interviews are our next milestone, using that same question set, before we'd ever ask anyone to believe in demand we haven't actually measured."

**Supporting evidence:** Discovery Report pp. 13–35 (synthetic-interview disclosure on every page); Appendix A2.

**Possible follow-up:** "So right now you have zero evidence anyone wants this?"

**Limitations to acknowledge:** Correct — zero real customer interviews have been conducted. This is the single largest evidence gap in the whole pitch, and we should say so plainly rather than downplay it.

---

## 2. "How do you know anyone will actually pay $8 a month for this instead of just asking ChatGPT for free?"

**Why they're asking:** Willingness-to-pay is the make-or-break assumption behind every other number in the deck.

**Spoken answer (~25s):** "Honestly, we haven't tested that with real money yet. What we do have is a spread of reactions across our synthetic personas that's itself informative — a DIY-minded homeowner wanted pay-per-use at $15–25 a job, a landlord wanted a one-time $30–50 report, a multi-property investor wanted per-door pricing instead of a flat subscription. That spread tells us one flat price won't fit everyone, which is exactly why willingness-to-pay testing is our next milestone, not a box we're claiming to have already checked."

**Supporting evidence:** Discovery Report, Synthetic Interviews #2 (Sarah), #4 (Michael), #6 (Patricia) — pricing reactions; Slide 8 milestone list.

**Possible follow-up:** "What's your fallback pricing model if $8/month tests badly?"

**Limitations to acknowledge:** No real transaction data exists. The $8/$80 price is live and functional in Stripe, but "live" means "collectible if someone pays," not "validated as the right number."

---

## 3. ⚠️ "What actually stops someone from canceling the week after their one repair job is finished?"

**Why they're asking:** This is the core business-model risk for anything tied to an infrequent event like a home repair — investors will probe churn immediately.

**Spoken answer (~25s):** "This is honestly our biggest open question, and our own synthetic interviews surfaced it directly — a couple of personas said if nothing breaks for a few months, they'd forget the app exists entirely. Our answer is that the value isn't the one job, it's the record: warranty tracking, repair history, and the fact that the next project is usually only a year or two away, not never. But we're treating three-year retention as a hypothesis to test with real customers, not a fact we're selling tonight."

**Supporting evidence:** Discovery Report, Synthetic Interview #1 (Jessica, p. 17) and #2 (Sarah, p. 20) — both raised this exact churn risk unprompted; Slide 7's explicit "retention is a hypothesis to test, not a fact."

**Possible follow-up:** "What's your actual measured churn rate?"

**Limitations to acknowledge:** There is no real retention data — this is a design hypothesis built on a plausible mechanism (accumulating records), not evidence of behavior.

---

## 4. ⚠️ "What stops Angi or Thumbtack from just building this feature next quarter?"

**Why they're asking:** Classic moat-feasibility question — big incumbents have the engineering resources to copy a feature fast.

**Spoken answer (~25s):** "Structurally, Thumbtack and Angi are paid by the contractor side of the match — building a feature that helps homeowners negotiate against the same contractors who pay their bills is a direct conflict with their own revenue model. That's a real incentive problem for them, not just an engineering gap. It doesn't mean they're incapable of building something that looks like Quote Checker — it means they have a structural reason not to make it genuinely adversarial to their paying customers. We're not claiming that's an unbreachable wall — we call our moat a hypothesis, not a given advantage, on purpose."

**Supporting evidence:** Discovery Report pp. 6–7 (Thumbtack/Angi lead-generation business model, described in their own materials); Appendix A1 moat section; `investor-critique.md`.

**Possible follow-up:** "What stops a new, homeowner-paid startup from copying you instead, with no such conflict?"

**Limitations to acknowledge:** Nothing legal or technical currently prevents replication — the only barrier identified is a business-model misalignment for the two largest incumbents specifically, and even that is reasoning, not a proven moat.

---

## 5. "Walk me through your $180–$216 lifetime value and under-$45 CAC — how much should I actually trust those numbers?"

**Why they're asking:** Standard unit-economics diligence; the specific range (not a single number) will also draw a "why a range" question.

**Spoken answer (~25s):** "At our real, live price — $8 a month or $80 a year — lifetime value comes out to $180 to $216 over an assumed three-year customer life at 75% gross margin, against a CAC target under $45, so roughly four to five to one. We show it as a range because the two plans produce different numbers and we didn't want to fake a single blended figure. But I want to be direct: every input in that sentence except the price itself — three-year life, 75% margin, that CAC target — is an assumption with zero real customers behind it yet."

**Supporting evidence:** Appendix A4 (original Discovery Report model vs. this session's price-corrected recalculation); `investor-critique.md` unit-economics section.

**Possible follow-up:** "What's your actual, measured CAC today, not the target?"

**Limitations to acknowledge:** CAC has never been measured — there's been no marketing spend and no paying customer. The 3-year life and 75% margin are both unvalidated planning assumptions.

---

## 6. "How will you actually get your first 100 customers — concretely, not in theory?"

**Why they're asking:** "Referrals" is the single most over-claimed word in early-stage pitches; investors want specifics.

**Spoken answer (~25s):** "Our proposed channel is referrals through real estate agents and home inspectors — people already standing in front of a homeowner at the exact moment repairs come up, and that idea is actually in our own Discovery Report, not something we invented for today's slide. We're also looking at organic search, since 'is this quote fair' is a real thing people search. But to be upfront: we haven't signed a single inspector or agent partnership yet. That's a proposed channel, not a proven one."

**Supporting evidence:** Discovery Report p. 2 ("growth will mostly come from referrals... real estate agents and home inspection professionals"); Slide 4, explicitly labeled "proposed, not yet tested."

**Possible follow-up:** "Have you talked to a single real estate agent or inspector about this?"

**Limitations to acknowledge:** No partnership conversations have happened. This channel is reasoned from the Discovery Report, not validated by outreach.

---

## 7. "Your SAM assumes half of households hire a $1,000-plus pro every year, and uses general ChatGPT adoption as an 'AI-readiness' filter. Why should I trust either number?"

**Why they're asking:** Market-sizing math is the easiest place to catch an unjustified assumption, and this deck now flags both numbers itself — an alert investor will probe exactly here.

**Spoken answer (~25s):** "Fair to push on both. The 50% figure is genuinely our own estimate — we say that on the slide now, it's not an external citation we're hiding. The ChatGPT-adoption number is real and verified — Pew Research, 34% of U.S. adults — but we think it actually overstates things for us, because ChatGPT usage skews younger and homeownership skews older. We flag that mismatch ourselves rather than let it pass as a clean proxy."

**Supporting evidence:** `pitch/market-size.md` full verification log; Appendix A3; Slide 4's verified/estimated tags.

**Possible follow-up:** "So your real addressable market could be meaningfully smaller than what's on the slide?"

**Limitations to acknowledge:** The 50% figure has no external source. The AI-readiness proxy is a known, explicitly-flagged weakness, not a clean measurement.

---

## 8. "What happens when the AI misreads a price or a line item — how often does that happen, and what's the damage?"

**Why they're asking:** AI reliability is the trust foundation of the entire product.

**Spoken answer (~25s):** "Honest answer: we haven't independently measured extraction accuracy yet, and that's a real gap. What limits the damage is a design choice — Job Files' alerts, like flagging a deposit over 30% or a missing permit, are plain rules-based code, not AI, so those specific checks can't hallucinate. The part that is AI — reading a PDF and comparing two contractors' numbers — is narrower in scope, and we'd want to benchmark its error rate against real quotes before claiming any specific accuracy figure."

**Supporting evidence:** `src/lib/job-alerts.ts` (rules-based, no AI call, per `prd.md`); `CLAUDE.md` stack section (Claude/Gemini extraction routes); Slide 3's "accuracy not yet independently measured."

**Possible follow-up:** "What if it confidently tells someone a bad quote is a good one?"

**Limitations to acknowledge:** No accuracy benchmark exists. Our own synthetic persona Michael Reynolds said a single confidently-wrong answer would be enough to lose his trust permanently — that's a real risk we're naming, not dismissing.

---

## 9. "Who's liable if homi tells someone a quote is fair and they get burned anyway?"

**Why they're asking:** Legal exposure question, increasingly standard for any AI product giving advice tied to money.

**Spoken answer (~25s):** "We've positioned homi as a second opinion — a plain-English check, not a professional inspection or legal advice — and that framing is actually written into our own product requirements, not something we added for this question. That distinction matters for liability. What we haven't done yet is have an actual lawyer review our terms of service or disclaimer language, and that's something we'd want in place well before this touches real money at scale."

**Supporting evidence:** `prd.md` ("a plain-English check rather than a professional second opinion").

**Possible follow-up:** "Would you carry liability insurance before launch?"

**Limitations to acknowledge:** No legal review has been conducted. Disclaimer language exists in intent, not in reviewed, binding form.

---

## 10. "You're storing people's financial documents, repair history, and home details. How secure is that, really?"

**Why they're asking:** Data sensitivity is high (financial + physical-address data), and investors know "we use Supabase" isn't automatically an answer.

**Spoken answer (~25s):** "Every table is scoped with row-level security in Supabase, so a person can only ever see their own jobs, quotes, and contractors — there's even a database trigger that stops someone from attaching a contractor that isn't theirs to a job. Premium billing runs straight through Stripe with no webhooks, so there's one source of truth instead of duplicated state that could drift. What we haven't done is a real third-party security audit, and Premium access today is enforced at the page level, not the database level — that's a known gap we're not hiding."

**Supporting evidence:** `CLAUDE.md` (Supabase RLS model, Stripe-as-source-of-truth, no webhooks); Appendix A5.

**Possible follow-up:** "So a free user could technically reach Premium data by calling Supabase directly?"

**Limitations to acknowledge:** Correct — that specific gap is documented in our own `CLAUDE.md`. No external security audit has been performed.

---

## 11. "Who else solves this, and why would someone pick homi over them?"

**Why they're asking:** Baseline competitive-landscape question, almost always asked somewhere in Q&A.

**Spoken answer (~25s):** "Thumbtack and Angi connect you to a pro and get paid when that pro wins the job — a real conflict if you want help negotiating against that same pro. HomeZada tracks maintenance and warranties but doesn't compare quotes. QuoteChecker.ai compares quotes but stops there. Nobody we found does both the comparison and the after-you-hire management, paid only by the homeowner. That's real, today. The deeper differentiation — data advantage, switching costs — is still a hypothesis we haven't proven."

**Supporting evidence:** Appendix A1 full competitor matrix; Discovery Report pp. 6–7.

**Possible follow-up:** "Those competitor figures are their own self-reported numbers, right?"

**Limitations to acknowledge:** Yes — Thumbtack's and Angi's industry-size and scale claims are their own stated figures, not independently verified by us.

---

## 12. "Is this really a standalone company, or just a feature Zillow or an insurer bolts on next year?"

**Why they're asking:** Existential question about whether the opportunity justifies a company versus a feature inside someone else's distribution.

**Spoken answer (~25s):** "We'd push back gently on 'just a feature.' The whole differentiation is being paid by the homeowner and only the homeowner — the moment a bigger platform bolts this on, their incentives eventually tilt toward whoever else is paying them, a partner, an insurer, a contractor network, the same conflict Thumbtack already has. Staying independent is the product. That's an argument, though, not a proof — we haven't tested it against an actual competing feature launch."

**Supporting evidence:** `investor-critique.md` competitive-differentiation section; Slide 5 homeowner-first positioning.

**Possible follow-up:** "Couldn't a homeowner-focused company add this as one feature among many without that conflict?"

**Limitations to acknowledge:** This is reasoning about incentives, not evidence from a real competing launch.

---

## 13. "As general AI models keep getting better at reading documents, doesn't your core advantage disappear?"

**Why they're asking:** Tests whether the founders understand their moat isn't the AI model itself.

**Spoken answer (~25s):** "If anything, that helps us more than it hurts — we're not selling the model, we're selling the workflow sitting on top of it: the job record, the rules-based alerts, warranty tracking, comparisons across contractors over time. A better model makes our extraction more accurate; it doesn't replace the record-keeping layer. We're not going to oversell that, though — it's the same 'hypothesis, not proof' caveat we put on the rest of our defensibility story."

**Supporting evidence:** Appendix A1 moat hypotheses; `investor-critique.md` defensibility section.

**Possible follow-up:** "What's stopping ChatGPT itself from adding 'upload your quotes' as a built-in feature?"

**Limitations to acknowledge:** No technical or legal barrier has been identified against that scenario. This is a structural argument, unproven.

---

## 14. "What actually keeps a customer around for three years instead of one?"

**Why they're asking:** Direct probe of the switching-cost assumption underlying the whole LTV model.

**Spoken answer (~25s):** "Today, honestly, switching costs are low — you could export your own records and leave with little friction. The theory is that it grows over time: the more repair history, warranties, and documents accumulate in homi, the more there is to lose by leaving. The real test is simple and specific — do homeowners who upload a second job stick around meaningfully longer than people who only ever use it once? We don't have that data yet."

**Supporting evidence:** Appendix A1 moat test ("does a homeowner upload a second job?"); Discovery Report p. 7.

**Possible follow-up:** "What if most homeowners only ever have one repair job a year and never build up that history?"

**Limitations to acknowledge:** Purely a hypothesized mechanism — no usage data exists on repeat engagement.

---

## 15. "Your product relies on reading PDFs and photos of contractor quotes. What about messy handwriting, bad scans, or non-standard formats — does this actually scale?"

**Why they're asking:** Technical-limitations question aimed at whether the core feature works in the real world, not just on clean demo files.

**Spoken answer (~25s):** "The upload pipeline handles PDF, JPEG, PNG, and WebP today, up to about four megabytes, which covers most scanned quotes and phone photos. What it genuinely struggles with is illegible handwriting or very poor scans — that's a real limitation, not a solved problem. The underlying app itself runs on a standard, proven stack, Next.js and Supabase, so scaling the software isn't the hard part — scaling the AI cost once we're off the free tier is the real open question."

**Supporting evidence:** `src/app/api/extract-quote` (accepted MIME types, 4MB limit); `CLAUDE.md` stack section.

**Possible follow-up:** "What's your fallback when the AI can't read a quote at all?"

**Limitations to acknowledge:** No tested fallback flow exists today for unreadable uploads; this hasn't been stress-tested against real-world messy documents.

---

## 16. "What happens to your margins when you actually have to pay for AI instead of running on Gemini's free tier?"

**Why they're asking:** AI-cost-at-scale is the classic trap question for any AI-native startup's unit economics.

**Spoken answer (~25s):** "Today it's free — Gemini's free tier, which is explicitly rate-limited, and we don't pretend that holds at real scale. We did price out the paid tier: at published rates, one quote comparison costs a fraction of a cent, so Quote Checker itself scales fine on cost. The piece we haven't modeled is Ask Gemini, our in-app chat — a conversation resends its history every turn, so cost grows with how long people chat, and we have zero usage data to estimate that yet."

**Supporting evidence:** `CLAUDE.md` Gemini section ("no automatic fallback to Claude... revisit before real people use it"); Appendix A4 cost breakdown.

**Possible follow-up:** "So your 75% margin assumption could be wrong specifically because of chat usage you haven't measured?"

**Limitations to acknowledge:** Correct — Ask Gemini's inference cost is entirely unmodeled, and it's flagged as the single biggest unmodeled cost risk in our own unit-economics worksheet.

---

## 17. "Are you profitable, or on a clear path to it?"

**Why they're asking:** Baseline financial-health question.

**Spoken answer (~20s):** "No — we have no revenue yet, so profitability isn't a meaningful claim to make today. What we can say is the variable-cost side looks manageable: payment processing and AI inference are both small relative to $80 a year. The real threat to our margin assumption is fixed infrastructure cost at near-zero customer count, not the AI itself — that's the honest risk, not hidden cost blowup."

**Supporting evidence:** Appendix A4 (Stripe 2.9%+$0.30/txn, Supabase $25+/mo as a fixed cost); `investor-critique.md`.

**Possible follow-up:** "How many paying customers before fixed costs stop dominating?"

**Limitations to acknowledge:** No break-even customer count has been calculated.

---

## 18. "Why is this specific team the right one to build this?"

**Why they're asking:** Execution risk — ideas are cheap, teams that ship aren't.

**Spoken answer (~25s):** "Between the four of us, we've already shipped 30 merged pull requests on a product that actually works end to end — Quote Checker, Job Files, Warranty Vault, Proof Log, real authentication, a live Stripe integration. That's not a mockup team walking in with slides. Our next milestones are real customer validation, a small pilot, willingness-to-pay testing, and retention testing, in that order."

**Supporting evidence:** Appendix A6 (full PR history by author); Slide 8.

**Possible follow-up:** "What's each person's relevant background outside this class project?"

**Limitations to acknowledge:** We haven't documented individual majors or outside experience yet — that's an open placeholder, not something we're avoiding on purpose.

---

## 19. "Who exactly is your first customer, and how do you know that's the right place to start?"

**Why they're asking:** Foundational beachhead question — "everyone with a house" is not a real target market.

**Spoken answer (~25s):** "Our proposed first customer is a recent or first-time homeowner handling a $1,000-plus HVAC, plumbing, or roofing repair — the highest-frequency, highest-dollar categories, and the moment people are most likely to be caught off guard. The underlying pain is real and sourced — over half of homeowners who hire a contractor go over budget. What's still unproven is that this exact segment is the right beachhead over, say, landlords; one of our own synthetic interviews actually suggested investors and homeowners might need different products entirely."

**Supporting evidence:** Clever Real Estate 2024 survey, verified (`pitch/market-size.md`); Slide 4; Discovery Report Synthetic Interview #6 (Patricia Bennett).

**Possible follow-up:** "Why not start with landlords, who have more repairs per year and might pay more?"

**Limitations to acknowledge:** Segment choice is a proposal, not tested against alternatives.

---

## 20. "Why would this be a recurring subscription instead of a one-time purchase, if a repair is a one-time event?"

**Why they're asking:** Pricing-model logic check.

**Spoken answer (~20s):** "Quote Checker is actually free and naturally one-time — you use it when you have a quote. The subscription is for Job Files and Warranty Vault, which are about ongoing protection: tracking payments and permits on a hired job, and keeping warranty records live for as long as you own the house, not just for one project. The honest caveat is we haven't proven people see enough ongoing value to keep paying — that's the retention question we're planning to test, not something we've already answered."

**Supporting evidence:** `CLAUDE.md` freemium split (Quote Checker/Proof Log free; Job Files/Warranty Vault Premium); Slide 7.

**Possible follow-up:** "Isn't $96 a year a lot for something used twice a year?"

**Limitations to acknowledge:** Recurring-value argument is reasoned from the product design, not measured against real willingness to renew.

---

## The five hardest questions to rehearse

These are flagged ⚠️ above because the honest answer admits a real, current gap rather than a strength — the risk isn't the question itself, it's answering defensively instead of plainly.

1. **#1 — Real customer validation.** The deck's biggest and most visible gap. Practice saying "zero real interviews yet" without sounding like it's news to the team.
2. **#3 — Retention after the repair is done.** The core business-model risk; our own synthetic interviews flagged it, which is actually a credibility asset if presented that way ("we found this ourselves") rather than a weakness to hide.
3. **#4 — Why can't an incumbent replicate this.** The moat argument is structural reasoning, not proof — rehearse stating the reasoning confidently while still calling it a hypothesis.
4. **#12 — Feature vs. standalone company.** The most philosophical/existential question on this list; there's no hard data either way, only an argument about incentives.
5. **#16 — AI cost at scale.** The margin story is genuinely fragile here — Ask Gemini's cost is the one thing in the entire unit-economics model that's completely unmodeled, and it's worth naming that before an investor finds it first.

---

# One-page cheat sheet — review right before presenting

**Positioning:** homi is a homeowner-first repair management platform — evaluate (Quote Checker), manage (Job Files), protect (Warranty Vault) — plus Proof Log and Ask Gemini.

**Verified numbers (say these with full confidence):**
- 53% of homeowners who hire a contractor go over budget; 46% face a significant delay — Clever Real Estate, 2024 survey of 1,000 U.S. homeowners.
- 86.99M U.S. owner-occupied households — U.S. Census Bureau HVS, Q2 2026.
- Median U.S. home age: 42 years — NAHB Eye on Housing, 2024 ACS.
- Labor-shortage index: 47% (Sept 2026), up from 42% (Apr 2025) — NAHB.
- Live price: **$8/month or $80/year**, via Stripe, working today.

**Projections / assumptions (say these as projections, every time):**
- LTV: **$180–$216** (not a single number) · CAC target: **<$45** · LTV:CAC: **4:1–4.8:1**.
- Assumes: 3-year customer life · 75% gross margin — both unvalidated.
- SAM: 14.8M households (our own estimate layered on Census data) · SOM scenarios in Appendix A3 (0.25%/1%/3%) — the 1% base case has no external benchmark.

**Differentiators (true today):**
- Paid by the homeowner only — no contractor lead fees (unlike Thumbtack/Angi).
- Only reviewed product combining quote comparison with full post-hire job management.

**Known limitations — say these before being asked:**
- Zero real customer interviews; all research to date is synthetic/AI-generated (disclosed throughout).
- Zero paying customers; CAC, retention, and margin are all projections.
- AI extraction accuracy has not been independently measured.
- Ask Gemini's inference cost at scale is entirely unmodeled.
- Premium access is enforced at the page level only, not the database level.
- No legal or security audit has been performed.

**Business milestones (not funding ask):**
1. Real customer validation
2. Small pilot launch
3. Willingness-to-pay testing
4. Retention testing

**Team (30 merged PRs, verified via GitHub):** Shami Mallu (Job Files, Gemini, account page, reminder emails) · Annia Correa (Quote Checker, Proof Log, PRD) · Osandi V. Kahandawala (Warranty Vault, warranty & document scanning) · Brightlyn Victor (Stripe Premium, sidebar, ZIP-code pricing).

**If you get rattled:** it's fine to say "we haven't tested that yet, and here's exactly how we would" — that answer, said calmly, is stronger than oversellng a number you don't actually have.
