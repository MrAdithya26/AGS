# Known issues and limits

| # | Issue | Effect | Plan |
| --- | --- | --- | --- |
| K1 | Migration 0011 is tested only on PGlite (Postgres 19 in memory); Supabase runs Postgres 15/17. | Small chance of a difference on the real server. | Apply on the restored staging project first and run the checks there (OWNER_ACTIONS 4). |
| K2 | True parallel numbering (two counters at the same second) cannot be tested in a single-connection test database. | Numbers use a row lock + a "skip taken" loop, so duplicates are refused, but this is not load-tested. | Load test on staging in P9. |
| K3 | Payment forms do not send an idempotency key yet. | A double click could still record a payment twice (the database is ready to refuse it). | Add the key to forms in P4 (billing). |
| K4 | Customers list still loads up to its old limit instead of paging. | Slow once there are thousands of customers. | P2. |
| K5 | Supabase sign-ups are open until the owner turns them off. | New sign-ups become inactive viewers (cannot see data), but should be closed. | OWNER_ACTIONS 2. |
| K6 | Only the app shell, login and search use the new components; other screens use the older class names re-styled with the same tokens. | Looks consistent; the inner screens are not yet rebuilt as tables/forms with the new components. | Rebuilt screen by screen in P2–P5. |
| K7 | Telugu labels cover the shell, login and search; screen contents are still English. | Staff screens partly English. | Add keys to `src/lib/i18n/dict.ts` as screens are rebuilt; a test fails if a Telugu label is missing. |
| K8 | 55+ lint warnings (`any` types) from older code. | None at run time. | Reduced as files are touched. |
| K9 | The TTD Assistant extension changes `govt_fee` after payment. | Allowed on purpose and logged as a price event. | Keep; review in P4. |
| K10 | ESLint 9 reports as deprecated in pnpm. | None. | Upgrade to ESLint 10 with eslint-config-next 16 together with Next.js 16 later (no blind major upgrades). |
