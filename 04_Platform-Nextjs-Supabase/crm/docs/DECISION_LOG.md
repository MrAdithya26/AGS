# Decision log (AGS Business OS)

Newest first. Business decisions for all of AGS stay in `01_Plans-Docs/DECISIONS.md`; this file is for technical choices in the platform.

| Date | Decision | Why |
| --- | --- | --- |
| 10 Dec 2026 | Build on the existing pro CRM (Next.js 15 + Supabase) instead of starting again. | Audit v1.0: it already has jobs, payments, customers, RLS and the TTD link; a rewrite would lose tested work. |
| 10 Dec 2026 | Work on branch `platform/p1`, never directly on `main`. | Netlify builds `main`; pushing there would deploy. |
| 10 Dec 2026 | Test the database with PGlite (Postgres in WebAssembly) and small shims for Supabase's `auth`, `vault`, `storage`, `cron`. | Docker is not installed and the Supabase project is paused; tests still run the real migrations. |
| 10 Dec 2026 | Money columns on requests are written only by database triggers; payments are insert-only. | Audit findings S1/S2: staff could edit paid amounts or delete payments. |
| 10 Dec 2026 | After money is received only owner/manager may change service charge or discount; government fee stays editable by staff and is logged. | The TTD Assistant updates the government fee after booking. |
| 10 Dec 2026 | Request numbers `AGS-<3-letter dept>-<DDMMYY>-<NNNN>`, counted per department per India day; old numbers kept. | Directive; readable by phone; existing receipts still match. |
| 10 Dec 2026 | Financial year in receipt numbers as `2627` (Apr 2026–Mar 2027). | Short, sorts correctly. |
| 10 Dec 2026 | Tailwind CSS v4 + own small components in shadcn style (Radix + cva), not the full shadcn CLI. | Same result, fewer files, no generator needed on Windows. |
| 10 Dec 2026 | Reuse the website's self-hosted Inter + Noto Sans Telugu files. | One look for website and app; no Google request, works on Hostinger. |
| 10 Dec 2026 | Language stored in a cookie per person; English default for staff, Telugu one click away. | Staff screens are mostly used by trained staff; customers' pages (P3) will default to Telugu. |
| 10 Dec 2026 | Role menu in code (`permissions.ts`) plus RLS in the database. | Menu hides what a role can't use; the database still refuses it if someone tries. |
| 10 Dec 2026 | Import stops after 80 s and continues on the next run. | Hostinger ends requests after 120 s; import already skips rows saved before. |
