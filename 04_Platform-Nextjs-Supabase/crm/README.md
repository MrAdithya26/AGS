# AGS Services Master – pro CRM (staff back-office)

> **Becoming AGS Business OS.** Version 0.8.0 (phases P1 + P2: staff foundation and the customer portal My AGS) is on branch `platform/p1`, not deployed. Start with [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md) and [`docs/OWNER_ACTIONS.md`](docs/OWNER_ACTIONS.md).

Status: **Phase 1a – foundation built** (login, roles, layout, database, catalogue). Plan: `../../01_Plans-Docs/AGS-SERVICES-MASTER-CRM-PLAN_v1.0.md`.

| Path | What |
|---|---|
| `web/` | Next.js 15 app (TypeScript). `pnpm install`, copy `.env.example` → `.env.local`, `pnpm dev`. Checks: `pnpm check` |
| `docs/` | AGS Business OS docs: status, owner actions, architecture, database, security, design system, testing, deployment, decisions, known issues |
| `supabase/migrations/` | Database migrations, applied in order to the Supabase project `ags-staging` |
| `schema/0001_crm_core.draft.sql` | Original design draft (kept for history) |

Free mode: everything runs on free plans. Paid features (WhatsApp Business API auto-send, SMS, automatic calls, AI voice agent) are switches that stay off until the owner approves the cost.
