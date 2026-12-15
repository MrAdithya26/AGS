# AGS Business OS – implementation status

Updated 15 Dec 2026 · branch `platform/p1` · app version **0.7.0** (not released, not deployed). Migration 0011 is applied to Supabase `ags-staging` (15 Dec 2026).

Legend: ✅ done and tested · 🟡 built, needs live test · ⬜ not started

## Phase P1 – foundation, safety, design system

| Item | State | Where |
| --- | --- | --- |
| pnpm instead of npm | ✅ | `web/pnpm-lock.yaml` |
| Automatic checks (typecheck, lint, tests, build) on every push | ✅ | `.github/workflows/platform-checks.yml` |
| Database test bench (real Postgres in memory, all migrations) | ✅ 29 DB tests | `web/tests/db/` |
| Money safety: paid/refunded only change through payments | ✅ | migration 0011 |
| Price lock after money is received (owner/manager only) | ✅ | migration 0011 |
| Payments cannot be edited or deleted; refunds limited to money held | ✅ | migration 0011 |
| Double-submit protection for payments (idempotency key) | ✅ database · ⬜ forms | migration 0011 |
| Request numbers `AGS-<DEPT>-<DDMMYY>-<NNNN>` per department per India day | ✅ | migration 0011 |
| Receipt / refund numbers `AGS-RCP-<FY>-<NNNNN>` / `AGS-RFD-…` | ✅ | migration 0011 |
| Invoice numbers `AGS-INV-<FY>-<NNNNN>` | ⬜ (counter table ready; invoices are P4) | |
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

## Phases P2–P9

| Phase | Subject | State |
| --- | --- | --- |
| P2 | Request lifecycle, SLA, assignment, public tracking `/t/[number]` | ⬜ |
| P3 | Customer portal and documents (private storage) | ⬜ |
| P4 | Billing: invoices, UPI QR (manual UTR check), GST only with real GSTIN | ⬜ |
| P5 | Role dashboards (employee, manager, accountant, CEO) | ⬜ |
| P6 | Notifications (free channels first), PWA offline | ⬜ |
| P7 | Partners and field agents | ⬜ |
| P8 | Reports, exports, audit views | ⬜ |
| P9 | Hostinger go-live, backups, monitoring | ⬜ needs owner approval |

Nothing in this branch has been applied to the live Supabase project or deployed. See `OWNER_ACTIONS.md`.
