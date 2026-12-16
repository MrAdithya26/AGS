# AGS Business OS – implementation status

Updated 16 Dec 2026 · branch `platform/p1` · app version **0.8.0** (not released, not deployed). Migrations 0011 (15 Dec) and 0012 (16 Dec 2026) are applied to Supabase `ags-staging` and checked there.

Legend: ✅ done and tested · 🟡 built, needs live test · ⬜ not started

## Phase P1 – foundation, safety, design system

| Item | State | Where |
| --- | --- | --- |
| pnpm instead of npm | ✅ | `web/pnpm-lock.yaml` |
| Automatic checks (typecheck, lint, tests, build) on every push | ✅ | `.github/workflows/platform-checks.yml` |
| Database test bench (real Postgres in memory, all migrations) | ✅ 47 DB tests (after P2) | `web/tests/db/` |
| Money safety: paid/refunded only change through payments | ✅ | migration 0011 |
| Price lock after money is received (owner/manager only) | ✅ | migration 0011 |
| Payments cannot be edited or deleted; refunds limited to money held | ✅ | migration 0011 |
| Double-submit protection for payments (idempotency key) | ✅ database · ⬜ forms (P3) | migration 0011 |
| Request numbers `AGS-<DEPT>-<DDMMYY>-<NNNN>` per department per India day | ✅ | migration 0011 |
| Receipt / refund numbers `AGS-RCP-<FY>-<NNNNN>` / `AGS-RFD-…` | ✅ | migration 0011 |
| Invoice numbers `AGS-INV-<FY>-<NNNNN>` | ⬜ (counter table ready; invoices are P3) | |
| Dates in India time everywhere | ✅ 8 unit tests | `web/src/lib/format.ts` |
| Requests list paged in the database (50 per page) | 🟡 | `web/src/app/(crm)/jobs/page.tsx` |
| Customers list paging | ⬜ | KNOWN_ISSUES K4 |
| Hostinger prep: health check, 80 s import budget, self-hosted fonts | ✅ | `/api/health`, import |
| Design tokens, components, Lucide icons, toasts | ✅ | `web/src/app/globals.css`, `web/src/components/ui/` |
| Role-based menu and page guard | ✅ 7 unit tests | `web/src/lib/permissions.ts` |
| Telugu / English switch | ✅ labels for shell + login | `web/src/lib/i18n/` |
| Global search (Ctrl+K) | 🟡 | `/search` |
| Installable app manifest | ✅ basic | `web/src/app/manifest.ts` |
| Each screen rebuilt with new components | ⬜ shell + login done; others use re-themed classes | KNOWN_ISSUES K6 |

## Phase P2 – customer portal, sign-in, tracking, documents, family (0.8.0)

| Item | State | Where |
| --- | --- | --- |
| New logins become customers, never staff; staff join by owner invitation (audit S5) | ✅ 3 DB tests | migration 0012, Staff page |
| Customer sign-in: Google and 6-digit email code (no passwords) | 🟡 needs owner setup (OWNER_ACTIONS 9–10) | `/portal/login` |
| First-time profile; links to the counter record only when email **and** mobile match | ✅ 2 DB tests | `/portal/profile` |
| My requests list and request page: steps, updates, charges, receipts | ✅ DB tests · 🟡 screens need live test | `/portal`, `/portal/r/[number]` |
| Customer asks for a service online (AGS number, price from the service, documents list, note) | ✅ 3 DB tests | `/portal/new` |
| Staff notes: internal, or shown to the customer | ✅ 1 DB test | request page (staff) |
| Public tracking: number + last 4 digits of mobile, no money or full name, 5 tries then 15-minute lock | ✅ 3 DB tests · screen checked in browser | `/t`, `/t/[number]` |
| Customer documents: own private folder, consent required, delete date 30 days after the request is finished | ✅ 2 DB tests | `/portal/documents`, request page |
| Deleting files past their date: button for owner/manager on the dashboard | ✅ DB test · 🟡 automatic schedule later (P7) | dashboard |
| Family members (add, list, remove from list) | ✅ 1 DB test | `/portal/family` |
| Privacy requests (copy / correct / delete my data) become a task | ✅ 1 DB test | `/portal/profile` |
| Telugu-first customer screens with English switch | ✅ 145 new labels, completeness test | `src/lib/i18n/dict.ts` |
| Disclaimer "independent private service, not government" on every customer page | ✅ | portal layout, tracking, sign-in |
| Service catalogue pages, quotes, appointments, feedback, complaints, notifications | ⬜ | P3, P6, P8 (see roadmap) |

## Roadmap P3–P9 (from the master plan)

| Phase | Subject | State |
| --- | --- | --- |
| P3 | Billing: price list, quote → approval → invoice `AGS-INV-<FY>-<NNNNN>` → payment → receipt PDF; UPI QR (manual UTR check); GST only with real GSTIN; gateway switch OFF | ⬜ |
| P4 | Auto-assignment, SLA timers, attendance, employee and manager dashboards | ⬜ |
| P5 | Partner portal and commissions | ⬜ |
| P6 | Notifications (free channels first), PWA offline | ⬜ |
| P7 | CEO and accountant dashboards, reports, exports, backups | ⬜ |
| P8 | Service knowledge cards, licences, renewals | ⬜ |
| P9 | Website switch, Sheet import, full test, Hostinger go-live | ⬜ needs owner approval |

Phase numbers now follow the master plan (`01_Plans-Docs/AGS-PLATFORM-MASTER-PLAN_v1.0.md`); the earlier draft of this table had them in a different order.

P2's database part (0012) is on `ags-staging`; the app itself is not deployed. Customer sign-in needs OWNER_ACTIONS 9–10 first.
