# Testing

Run in `04_Platform-Nextjs-Supabase/crm/web`:

```powershell
pnpm check
```

That runs `pnpm typecheck`, `pnpm lint` and `pnpm test`. GitHub runs the same plus `pnpm build` on every push (`.github/workflows/platform-checks.yml`).

## What is tested (16 Dec 2026: 62 tests, all passing)

| File | Tests | Covers |
| --- | --- | --- |
| `tests/db/migrations.test.ts` | 4 | all migrations apply; RLS on every table; first login = owner, later logins = customers; anon has no table access |
| `tests/db/portal.test.ts` | 18 | staff invitations, customer isolation, profile linking, online requests, customer-visible notes, public tracking and its lock, anon limited to tracking, customer files and their delete date, family, privacy requests |
| `tests/db/security.test.ts` | 18 | money rules, price lock, payment rules, refunds, idempotency, receipt numbers, cash figures, role access, dashboard |
| `tests/db/numbering.test.ts` | 7 | AGS request numbers, daily reset in India time, per-department counters, backdating, skip taken, old numbers kept |
| `tests/unit/format.test.ts` | 8 | India dates after midnight, ₹ format, amount in words, Aadhaar check digit, mobile, WhatsApp text |
| `tests/unit/permissions.test.ts` | 7 | menu per role, page guard, Telugu labels complete |

Database tests use **PGlite** (Postgres in WebAssembly) with small stand-ins for Supabase's `auth`, `vault`, `storage` and `cron` (`tests/db/supabase-shim.sql`). Each test file builds a fresh database from all migrations (about 20–30 s).

## Not covered yet

- Browser tests (Playwright) of signed-in screens – need a test customer on ags-staging after migration 0012 (KNOWN_ISSUES K11).
- Load test of numbering under many parallel users – staging, P9.
- Differences between PGlite (Postgres 19) and Supabase (15/17) – apply to staging first.
