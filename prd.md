# homi — Product Requirements Document

**PRODUCT:**
homi

**USER:**
A homeowner managing a repair job (HVAC, plumbing, roofing, electrical, pool, or appliance work) from getting quotes through hiring a contractor. They don't read contracts for a living, don't know typical repair prices, and want a plain-English check rather than a professional second opinion.

**PROBLEM:**
Homeowners handling a repair job have no easy way to tell whether a contractor's quote is fair, to catch deposit, permit, and warranty risks once they've hired someone, and to keep the records that protect what they've paid for.

**CORE USER STORY:**
As a homeowner handling a repair job, I can compare quotes from two or more contractors, get warned about deposit, permit, and warranty risks after I hire one, and keep warranty records in one place, so that I can make a fair hiring decision and protect my investment through the life of the job.

**FEATURES (maximum 3):**

1. **Quote Checker** — Done means: uploading quotes from two or more contractors for the same job produces a comparison showing line items missing from one quote but present in another, line items flagged as priced high (against the other quotes or reference price ranges), a plain-English deposit/warranty note per quote, and a short summary.

2. **Job Files alerts** — Done means: once a job has an accepted quote and the homeowner has logged payments, change orders, permit status, and files, Job Files automatically warns when: the deposit is over 30% of the quote, change orders raised the price, payments exceed the agreed total, no permit is on record for a hired job, no warranty is on file, or no contract has been uploaded for a hired job. No AI call is involved.

3. **Warranty Vault** — Done means: adding a warranty with a start date and length computes and shows an end date and status (active, ending soon within 60 days, or expired), and the warranty stays searchable even after its linked job is deleted.

*homi also ships a Proof Log and a Stripe-based Premium plan (gating Job Files and Warranty Vault); both exist in the codebase but aren't among the three core features above, per the template's limit.*

**OUT OF SCOPE (the v2 parking lot):**
- Enforcing Premium at the database level (today it's only a page-level gate).
- An automatic, paid AI fallback for when Gemini's free-tier limit is hit.
- Persisting subscription status outside Stripe (no webhooks; Stripe is the only source of truth today).

**DATA WE STORE:**
Everything is organized around a **job**: its details, permit status, chosen contractor, and the accepted quote's price/deposit/warranty, copied over as a permanent baseline. A job can have several **quotes** (with the Quote Checker's saved comparison), **files**, **payments**, **change orders**, and **proof log entries**. **Warranties** are usually linked to a job but outlive it — deleting the job only unlinks them. **Contractors** are each homeowner's own private list. Jobs can be shared with another account as an editor or viewer. Each person's private chat history with the Ask Gemini assistant is also stored, under the internal database name "Muse" — an old working name that never appears in the app itself. A profile is created for everyone who signs up.
