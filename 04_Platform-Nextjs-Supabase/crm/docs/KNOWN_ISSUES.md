# Known issues and limits

| # | Issue | Effect | Plan |
| --- | --- | --- | --- |
| K1 | ~~Migration 0011 tested only on PGlite.~~ Closed 15 Dec 2026: applied to `ags-staging` (Postgres 17) and checked there. | – | – |
| K2 | True parallel numbering (two counters at the same second) cannot be tested in a single-connection test database. | Numbers use a row lock + a "skip taken" loop, so duplicates are refused, but this is not load-tested. | Load test on staging in P9. |
| K3 | Payment forms do not send an idempotency key yet. | A double click could still record a payment twice (the database is ready to refuse it). | Add the key to forms in P4 (billing). |
| K4 | Customers list still loads up to its old limit instead of paging. | Slow once there are thousands of customers. | With the screen rebuilds (K6). |
| K5 | Sign-ups were closed on 15 Dec 2026 (OWNER_ACTIONS 2). Customers need them open. | Customers can't sign in until they are opened again. | 0012 is applied (16 Dec), so it is now safe to open them: OWNER_ACTIONS 9. |
| K6 | Only the app shell, login and search use the new components; other screens use the older class names re-styled with the same tokens. | Looks consistent; the inner screens are not yet rebuilt as tables/forms with the new components. | Rebuilt screen by screen in P2–P5. |
| K7 | Telugu labels cover the shell, login and search; screen contents are still English. | Staff screens partly English. | Add keys to `src/lib/i18n/dict.ts` as screens are rebuilt; a test fails if a Telugu label is missing. |
| K8 | 55+ lint warnings (`any` types) from older code. | None at run time. | Reduced as files are touched. |
| K9 | The TTD Assistant extension changes `govt_fee` after payment. | Allowed on purpose and logged as a price event. | Keep; review in P4. |
| K11 | Signed-in customer screens are checked only through database tests and the build, not clicked through in a browser with real data. | Layout problems may show on first live use. | Test on ags-staging after 0012 and the sign-in setup (OWNER_ACTIONS 8–10). |
| K12 | Database messages shown to customers (e.g. "Please enter a 10-digit mobile number") are English only. | Telugu users see a short English sentence for errors. | Map them to Telugu labels in P6. |
| K13 | Email codes need an email sender (SMTP). Supabase's built-in sender only mails the project team and very few per hour. | Email-code sign-in won't reach customers until SMTP is set up; Google sign-in works without it. | OWNER_ACTIONS 10 (free Brevo account). |
| K14 | Deleting files past their date is a button on the dashboard (owner/manager), not automatic. | Someone has to press it. | Schedule it in P7 (needs a server key on Hostinger). |
| K15 | Staff can't yet link a customer login to a different customer record from the screen. | Duplicates (same person, two records) need a manager in Supabase. | Merge screen with the customer screen rebuild. |
| K16 | `ags-staging` also has an older test app in the `public` schema. Its sign-up trigger adds a `public.profiles` row for every new login. | Harmless extra rows; it can't read `crm`. | Remove the old app's tables and trigger in P9 after a backup (owner approval). |
| K10 | ESLint 9 reports as deprecated in pnpm. | None. | Upgrade to ESLint 10 with eslint-config-next 16 together with Next.js 16 later (no blind major upgrades). |
