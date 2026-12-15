# Decision log (AGS Business OS)

Newest first. Business decisions for all of AGS stay in `01_Plans-Docs/DECISIONS.md`; this file is for technical choices in the platform.

| Date | Decision | Why |
| --- | --- | --- |
| 16 Dec 2026 | Phase numbers follow the master plan: P2 = customer portal, sign-in, tracking, documents, family. | The directive says "follow the original AGS roadmap"; the first status table had a different order. |
| 16 Dec 2026 | New logins become customer accounts; staff only by owner invitation (email). | Audit S5: any sign-up became a staff row. Customers must be able to sign up freely. |
| 16 Dec 2026 | Customers reach data only through `portal_*` database functions, not through table policies. | Staff tables have columns customers must not see (internal notes, staff names, other customers); column-level rules per role are not possible with one `authenticated` role. Each function filters by the signed-in customer and is tested. |
| 16 Dec 2026 | Link a login to a counter record only when verified email **and** mobile both match. | Staff may have typed a wrong email; email alone could show one person's requests to another. |
| 16 Dec 2026 | Public tracking = request number + last 4 mobile digits, no money or names, lock after 5 wrong tries. | Free (no SMS OTP); enough to stop guessing; shows nothing sensitive. |
| 16 Dec 2026 | Customer uploads go straight from the phone to private storage, then the server records them. | No 10 MB file passes through Hostinger (time and size limits). |
| 16 Dec 2026 | Delete customer uploads 30 days after the request is finished; manual button for now. | Master plan "auto-delete after 30 days"; automatic deletion needs a server key, which waits for Hostinger (P7). |
| 16 Dec 2026 | Close every `crm` function to the public and grant one by one. | Postgres lets anyone run new functions by default; opening the schema to anon for tracking would have exposed them. |
| 10 Dec 2026 | Build on the existing pro CRM (Next.js 15 + Supabase) instead of starting again. | Audit v1.0: it already has jobs, payments, customers, RLS and the TTD link; a rewrite would lose tested work. |
| 10 Dec 2026 | Work on branch `platform/p1`, never directly on `main`. | Netlify builds `main`; pushing there would deploy. |
| 10 Dec 2026 | Test the database with PGlite (Postgres in WebAssembly) and small shims for Supabase's `auth`, `vault`, `storage`, `cron`. | Docker is not installed and the Supabase project is paused; tests still run the real migrations. |
| 10 Dec 2026 | Money columns on requests are written only by database triggers; payments are insert-only. | Audit findings S1/S2: staff could edit paid amounts or delete payments. |
| 10 Dec 2026 | After money is received only owner/manager may change service charge or discount; government fee stays editable by staff and is logged. | The TTD Assistant updates the government fee after booking. |
| 10 Dec 2026 | Request numbers `AGS-<3-letter dept>-<DDMMYY>-<NNNN>`, counted per department per India day; old numbers kept. | Directive; readable by phone; existing receipts still match. |
| 10 Dec 2026 | Financial year in receipt numbers as `2627` (Apr 2026–Mar 2027). | Short, sorts correctly. |
| 10 Dec 2026 | Tailwind CSS v4 + own small components in shadcn style (Radix + cva), not the full shadcn CLI. | Same result, fewer files, no generator needed on Windows. |
| 10 Dec 2026 | Reuse the website's self-hosted Inter + Noto Sans Telugu files. | One look for website and app; no Google request, works on Hostinger. |
| 10 Dec 2026 | Language stored in a cookie per person; English default for staff, Telugu one click away. | Staff screens are mostly used by trained staff; customers' pages default to Telugu (done in P2). |
| 10 Dec 2026 | Role menu in code (`permissions.ts`) plus RLS in the database. | Menu hides what a role can't use; the database still refuses it if someone tries. |
| 10 Dec 2026 | Import stops after 80 s and continues on the next run. | Hostinger ends requests after 120 s; import already skips rows saved before. |
