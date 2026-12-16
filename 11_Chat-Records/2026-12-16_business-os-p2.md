# AGS Business OS – phase P2, customer portal (16 Dec 2026)

Chat: Claude Code desktop session in `C:\Projects\AGS` (same session as P1 and the audit).

## What was asked

"Yes, start P2" – the next phase of the AGS Business OS directive. The directive says to follow the original roadmap, where P2 is the customer portal: sign-in (Google, email code), customers see only their own requests, tracking page, document upload with consent and auto-delete, family members, Telugu + English. Version 0.8.0.

## What was decided

- Phase numbers follow the master plan (the P1 status table had them in another order; corrected).
- New logins become customers; staff join only by owner invitation (fixes audit S5).
- Customers use `portal_*` database functions, never staff tables; each filters by the signed-in customer and is tested.
- Link to a counter record only when email **and** mobile match.
- Tracking: number + last 4 digits of mobile, lock after 5 wrong tries; no money or names.
- Uploads go straight to private storage; deleted 30 days after the request is finished (button for now, automatic later).
- Full list: `04_Platform-Nextjs-Supabase/crm/docs/DECISION_LOG.md`.

## What was made (version 0.8.0)

- Migration `0012_customer_portal.sql` (not applied to Supabase yet).
- Screens: `/portal/login`, `/portal`, `/portal/r/[number]`, `/portal/new`, `/portal/documents`, `/portal/family`, `/portal/profile`, `/t`, `/t/[number]`; staff invitations, customer-visible notes, customer uploads, dashboard notices.
- 145 new Telugu + English labels.
- 62 tests pass (18 new); typecheck and build pass; lint 0 errors. Sign-in and tracking pages checked in the browser on desktop and phone.

## Migration 0012 applied (16 Dec 2026)

Owner: "Backup done, apply 0012". The first approval box in Supabase timed out (nothing applied); sent again and applied as `crm_0012_customer_portal`. Before applying, the project was checked: running, on 0011, 1 login, 2 requests. An older test app's trigger and file rules were found on the same project; they only touch their own tables. After applying: structure checked, then a full customer test inside a transaction that was undone (all checks passed, nothing left behind). Supabase security report: nothing new to fix.

## Still open

- Owner: open sign-ups, set the app address, email template, Brevo email sender and Google sign-in (`docs/OWNER_ACTIONS.md` steps 8–12); leaked-password protection (5b); Voter ID / Govt schemes codes; Aadhaar legal check; Hostinger decision; Drive upload.
- Live click-through of the signed-in customer screens (KNOWN_ISSUES K11).
- Next phase P3: billing (quotes, invoices, UPI QR, receipts PDF).
