# AGS Platform – Repository Audit

**Version 1.0 · 10 Dec 2026 · Read-only audit of `MrAdithya26/AGS` at commit `ac5200b`**
Scope: whole repo, with the focus on the pro CRM in `04_Platform-Nextjs-Supabase/crm/` (v0.6.1), which the master plan turns into AGS Platform.

**How this audit was done:** every source file of the CRM (about 2,200 lines), all 10 database migrations and the project docs were read. No code was changed, no package was installed, the app was **not built or run**, and Supabase was **not** contacted. As a result, nothing that needs the live app or live database has been checked yet (see section 0.3).

---

## 0. Summary for the owner (plain words)

- **The CRM is a good base and is worth keeping.** It is small, clean, and already has the hard parts done: the database design, logins and roles, encrypted ID numbers, bookings, receipts, cash closing and a dashboard.
- **It is not ready for customers or partners.** There is only a staff login. Customer and partner accounts, invoices, UPI QR, automatic messages, SLA timers and auto-assignment are missing.
- **Fix 6 security and money problems before adding anything new.** The main ones: staff can change payment records and the "paid" amount directly, and anyone who signs up gets a staff record.
- **There are no automatic tests.** Add them first, so new work can't quietly break old work.
- **Hostinger Node.js:** the app fits after small changes. The biggest risk is the Sheet import, which can take longer than Hostinger's 120-second limit.
- **Design:** neat and readable, but it uses blue instead of the AGS navy + saffron, has English-only menus and no reusable components. It needs a proper design system before the customer portal is built.

### 0.1 What was in the request but does not exist
- `ON-HOLD.md` is at `04_Platform-Nextjs-Supabase/crm/ON-HOLD.md`, not at the repo root.
- There are no automated CRM tests and no bug tracker. The known bugs in section 4 were all found by reading the code.
- The repo has no RLS tests, CI, linting or formatter config.

### 0.2 Other apps in the repo (outside the main focus)
| Folder | What | Status |
|---|---|---|
| `02_Website-WordPress` | AGS Theme 1.0.0, Site Kit 1.0.0, AGS Core 1.0.0 (PHP) | Built and tested locally; not live yet |
| `03_WhatsApp-Site` | One-page site | Ready; placeholder phone/email |
| `12_Services-Master-Sheet` | Sheet CRM v4.0.0 (Apps Script) | Released; the current shop tool |
| `13_TTD-Assistant-Extension` | Chrome extension 2.0.0; talks to the CRM's Supabase API | Working; has 1 test file (`test/crm-sync.test.js`) |

### 0.3 Not checked yet (needs the live system)
- Whether Supabase `ags-staging` is paused or restorable, and whether its schema matches migrations 0001–0010.
- Supabase Auth settings: whether public sign-ups are on, and email confirmation.
- Whether `npm run build` / `typecheck` pass. No `node_modules` are present, and installing them was not allowed.
- How the UI looks in a browser, on a phone and in dark mode. The UI review below is based on the code.
- Whether the Netlify site is still live and pointing at the paused database.

---

## 1. Current architecture

```
Browser (staff only)
   │  HTTPS
Next.js 15.5 app (App Router, React 19.1, TypeScript 5.8)       ← 04_…/crm/web
   ├─ middleware.ts: refresh session, redirect signed-out → /login
   ├─ Server Components read data with the user's session (anon key + cookie)
   ├─ Server Actions write data (forms, no client-side state library)
   └─ /export (CSV), /receipt/[id] (print), /auth/signout
   │  supabase-js (@supabase/ssr), schema "crm"
Supabase project "ags-staging" (Mumbai, free plan, currently paused)
   ├─ Postgres schema crm: 28 tables, 2 views, RLS on every table
   ├─ Auth: email + password; trigger creates a staff row for every new user
   ├─ Vault secret crm_id_key → pgp_sym_encrypt for ID numbers
   └─ Storage bucket crm-files (private, 10 MB, signed URLs 5 min)
Also talking to the same database: TTD Assistant extension (REST, staff login)
Hosting today: Netlify (netlify.toml at repo root + in web/). Planned: Hostinger Node.js.
```

- **Security model:** every request uses the signed-in user's token, so the database rules (RLS) decide access. The app never uses the service-role key. This is the right design.
- **Money** is stored in paise (`bigint`), which is correct.
- **Numbering:** `TTD-2611-0001` (prefix-YYMM-counter) for jobs, `R-2611-0001` / `RF-…` for receipts. The plan wants `AGS-TTD-DDMMYY-NNNN`.

### Versions
| Package | Version | Note |
|---|---|---|
| next | 15.5.29 | Current major is 16; 15.5 is fine to start. Upgrade later (in 16, `middleware` becomes `proxy`) |
| react / react-dom | 19.1.10 | OK |
| typescript | 5.8.3 | OK, `strict: true` |
| @supabase/ssr | 0.12.7 | OK |
| @supabase/supabase-js | 2.119.0 | OK |
| @netlify/plugin-nextjs | 5.16.7 (dev) | Remove when leaving Netlify |
| UI / charts / PDF / tests | none | No component library, no chart library, no test runner, no ESLint |

The app has only 5 runtime dependencies, which is a strength: there is very little supply-chain risk and upgrades are easy.

---

## 2. Feature-by-feature classification

Legend: ✅ Working · 🟡 Partially implemented · ❌ Not implemented · 🔒 Needs security review · 🎨 Needs redesign

| # | Feature | Status | Evidence / notes | Reuse? |
|---|---|---|---|---|
| 1 | Staff login (email + password) | ✅ 🔒 | `login/actions.ts`, middleware. No MFA, no "forgot password" screen, no login-attempt limits beyond Supabase defaults | Reuse |
| 2 | Roles (owner, manager, counter, agent, accountant, viewer) | ✅ 🔒 | `staff_role` enum and RLS helpers. Roles don't match the plan (customer, partner, employee, branch head, CEO are missing) | Extend |
| 3 | Staff onboarding | 🟡 | The owner has to add users in the Supabase dashboard, then switch them on (`staff/page.tsx`). No invite flow | Redesign |
| 4 | Customer 360 (profile, family, consent, tags) | ✅ | `customers/*`, migration 0004. Duplicate check on mobile + name | Reuse |
| 5 | Encrypted ID numbers (Aadhaar, PAN…) | ✅ 🔒 | Vault key and pgcrypto; last 4 digits shown; reveal limited to owner/manager and logged. Storing full Aadhaar numbers needs a legal check | Reuse, review |
| 6 | Customer documents (private storage) | 🟡 🔒 | Upload and signed links work. `delete_after` is saved but **nothing deletes the file**. Every staff member can read every file | Extend |
| 7 | Departments, services, prices | ✅ | `departments/*`, 19 departments and starter services seeded | Reuse |
| 8 | Workflow steps per department | ✅ | Editor with outcome (open/success/failed/cancelled) | Reuse |
| 9 | Custom form fields per department | ✅ | JSON `form_fields`, request/result stages | Reuse |
| 10 | Jobs / bookings (create, steps, timeline) | ✅ | `jobs/*`, triggers write `job_events` | Reuse |
| 11 | Job numbering | 🟡 🎨 | Concurrency-safe counter, but format is `TTD-2611-0001`, not the plan's `AGS-TTD-DDMMYY-NNNN` | Change (P1) |
| 12 | Assignment | 🟡 | Manual "assigned to" only. No auto-assignment, skills or attendance | Build (P4) |
| 13 | SLA / late work | 🟡 | `sla_days` and `expected_date` exist; "late" filter and dashboard count. No amber/red timers or alerts | Build (P4) |
| 14 | Payments and receipts | ✅ 🔒 | Receipt numbers, A4/A5/80 mm print, amount in words, Telugu labels. Money records can be edited by any non-viewer staff (see section 4) | Reuse after fixes |
| 15 | Refunds | 🟡 🔒 | Refund entries work, but the refund is not limited to the amount paid. No approval step | Fix |
| 16 | Invoices, quotes, GST | ❌ | Receipts only | Build (P3) |
| 17 | UPI QR / payment link | ❌ | – | Build (P3) |
| 18 | Payment gateway | ❌ | – (planned as an OFF switch) | Build later |
| 19 | Cash closing | ✅ 🔒 | Per staff per day, expected worked out by the database. Payment time and "received by" can be set by the client, so the totals can be faked | Reuse after fixes |
| 20 | Portal wallets (IRCTC/AEPS…) | ✅ | Balances view, top-up/debit/refund | Reuse |
| 21 | Dashboard | ✅ 🎨 | KPIs with "vs previous", 6-month bars, work queue, by department, by staff. Same view for every role: viewers and agents see all revenue | Redesign per role |
| 22 | Reports and CSV export | ✅ | By service, daily; CSV for jobs/payments/customers (customers limited to owner/manager) | Reuse, add Excel/PDF |
| 23 | Import from Sheet edition | ✅ ⚠️ | Works, but goes row by row (up to 2,000) in one request. It may time out on Hostinger, and it is not all-or-nothing | Rework |
| 24 | Message templates and WhatsApp one-tap | 🟡 | Telugu/English templates, `wa.me` link, "mark sent" log. No email, push or Telegram | Extend (P6) |
| 25 | Automations, tasks, leads, calls, API keys | ❌ | Tables exist, no screens and no engine | Build later |
| 26 | Audit log | 🟡 | Logs customers, families, catalogue, payments, cash and wallets. **Job price edits are not logged** (only job deletes). No screen to read it | Extend |
| 27 | Multi-branch | ❌ | `branch_id` columns exist; RLS ignores branches | Build later |
| 28 | Customer portal / tracking page | ❌ | – | Build (P2) |
| 29 | Partner portal and commission | ❌ | – | Build (P5) |
| 30 | Settings screen (shop details, receipt text) | ❌ | Values are seeded in `settings` but can only be edited in the Supabase dashboard | Build (P1) |
| 31 | TTD Assistant link | ✅ 🔒 | `ttd_devotees()` decrypts full ID numbers in bulk for counter/agent staff (logged) | Reuse, review |
| 32 | Telugu UI | 🟡 | Receipts, step labels and templates are bilingual. **Menus, buttons, forms and errors are English only** | Redesign |
| 33 | Dark mode | ✅ | CSS variables, follows the system setting | Reuse |
| 34 | PWA / push | ❌ | – | Build (P6) |
| 35 | Backups | ❌ | Supabase free plan only | Build (P7) |
| 36 | Tests | ❌ | None for the CRM | Build first |

---

## 3. Security problems (most important first)

| # | Problem | Why it matters | Fix |
|---|---|---|---|
| S1 | **Money columns on `jobs` can be changed directly.** RLS lets any non-viewer staff `UPDATE jobs`, including `paid`, `refunded`, `govt_fee`, `service_charge` and `discount`. Only deletes are audited | A staff member can mark a job as paid or cut its price with no trace. Receipts and the dashboard then show wrong figures | Column-level grants (revoke update on money columns) or a trigger that blocks direct changes. Audit every job update |
| S2 | **Payments can be edited and backdated.** `payments_update` lets any non-viewer staff change amounts. Inserts accept a client-sent `at` (time) and `received_by` | Cash closing and daily reports can be faked, for example by moving a payment to another day or another person | Make payments append-only (no update; corrections only as new reversal entries). Set `at = now()` and `received_by = auth.uid()` in the trigger, except for owner-only imports |
| S3 | **Every sign-up becomes a staff row.** The `handle_new_user` trigger fires for every `auth.users` insert. The setup guide doesn't say to turn off public sign-ups | Strangers can create accounts. They stay "off", but the plan's customer and partner logins will all land in the `staff` table | Turn off public sign-ups now. In P2, separate the profile types: a staff row only when invited |
| S4 | **Refunds aren't limited to the amount paid** | A refund larger than the payment can be recorded | Check in the database (refunded ≤ paid). Refunds over a set amount need a manager |
| S5 | **Bulk decryption of full ID numbers** (`ttd_devotees`) for counter/agent staff, plus the owner/manager "reveal" | Under UIDAI rules and the DPDP Act, keeping and showing full Aadhaar numbers carries legal risk. Leaking one export exposes many people | Get a legal opinion on storing full Aadhaar numbers. Prefer storing only the last 4 digits, plus the full number only where a form truly needs it, with expiry. Add a rate limit and owner alert on bulk pulls |
| S6 | **Every staff member can read every document and every customer**, including viewers. No branch or department limits | Least-privilege rule broken; matters once there are more staff and branches | Department and branch scoping in RLS (the `staff_departments` table already exists) |
| S7 | `job_counters` is writable by staff | Low risk (numbers stay unique), but they can be confused | Write access only through the trigger |
| S8 | Database error text is shown to users (`error.message` in redirects) | Leaks table and constraint names; confusing for staff | Map errors to friendly bilingual messages; log the details on the server |
| S9 | No MFA for owner/manager; no session timeout setting | The owner account can reveal ID numbers | Turn on Supabase MFA (TOTP, free) for owner/manager |
| S10 | `delete_after` for documents is never enforced | Breaks the consent and auto-delete promise (DPDP) | Scheduled clean-up job (pg_cron) |
| S11 | `cash_expected()` lets any staff see any other staff's daily totals | Minor privacy issue | Allow only yourself or admins |
| S12 | Search input goes into PostgREST `.or()` with light cleaning | Low risk (RLS still applies), but brittle | Use separate `.ilike()` filters or an RPC |

What's already good: RLS on every table, no `anon` grants, the service-role key never used in the app, an encryption key the browser can't reach, `security definer` functions with a fixed `search_path`, the encrypted column hidden from the browser, the first user becoming owner, and no secrets in the repo (scan of all tracked files was clean).

---

## 4. Known bugs (found by reading the code)

| # | Bug | Where |
|---|---|---|
| B1 | The jobs list loads the newest 300 jobs and **then** filters "open/late" in JavaScript. Older open jobs disappear from the list | `jobs/page.tsx` |
| B2 | The "late" filter uses the UTC date. From 00:00 to 05:30 India time it is a day behind | `jobs/page.tsx` (`new Date().toISOString()`) |
| B3 | `fmtDate` and message dates use the server's time zone. On a UTC server (Netlify/Hostinger), receipts for payments between 00:00 and 05:30 IST show the **previous day** | `lib/format.ts`, `lib/messages.ts` |
| B4 | Dashboard "last 6 months" uses the UTC month start | `0008_dashboard_reports.sql` |
| B5 | The customers list is capped at 200 with no pagination | `customers/page.tsx` |
| B6 | Import is not all-or-nothing and can time out halfway | `import/actions.ts` |
| B7 | Docs are out of date: `04_…/README.md` says "code not imported", `crm/README.md` says "Phase 1a", and `PROJECT-STATUS.md` was last updated 11 Nov | docs |
| B8 | Older docs still say `agservices.in`; the owner confirmed `agsservices.in` on 2 Dec 2026 | README, CRM setup guide, project status |

---

## 5. Database review

**Good:** clear naming, uuid keys, money in paise, generated `total`, indexes on the main lookups, audit triggers, concurrency-safe numbering, a separate `crm` schema, and seeds from the Sheet edition.

| # | Problem | Fix |
|---|---|---|
| D1 | Job number format is different from the plan | New counter table keyed by (dept code, IST date), new format; keep old numbers |
| D2 | `departments.code` (e.g. `TRAIN`, `VOTER_ID`) doesn't match the plan codes (`TRN`, …). `job_prefix` is shared (`AGS`, `TRV`, `QS`) | Add a `short_code` (3 letters) column for numbering |
| D3 | `jobs.paid` and `refunded` are copies of the payment totals (kept in sync by a trigger, but editable) | Lock them (S1) or compute them in a view |
| D4 | `payments` mixes receipts and refunds and has no link to an invoice | Add `invoices`, `invoice_lines` and `payment_allocations` in P3 |
| D5 | No `customer_users` / `partners` / `commissions` / `attendance` / `sla` tables | Add per phase |
| D6 | `details jsonb` holds key booking data (from/to, slot, people) with no checks | Fine for flexibility; add GIN indexes and check constraints for fields used in reports |
| D7 | `messages`, `automations`, `calls`, `tasks`, `leads`, `api_keys` are unused | Keep; build them in P6 |
| D8 | Gotram is stored in free-text `notes` and read back with a regex | Proper column or a `details` key |
| D9 | No soft delete; owners hard-delete jobs and customers | Add `archived_at`; never hard-delete money-linked rows |
| D10 | The migrations are not checked against the live database (it is paused) | Run `supabase db diff` after restoring |
| D11 | Migrations have no tests | pgTAP or SQL tests for RLS per role |

---

## 6. Hostinger Node.js compatibility

**Verdict: compatible with small changes.** The limits below come from the master plan (Business plan, 120-second requests, no WebSockets). Check the current Hostinger terms in hPanel before deploying.

| Item | Status |
|---|---|
| Next.js 15 with `next build` + `next start` on Node 22 | ✅ standard Node server |
| Middleware, Server Actions, Route Handlers | ✅ run in the Node server |
| WebSockets / Supabase Realtime | ✅ not used now. Don't plan live updates that need WebSockets on this plan; use polling |
| 120-second request limit | ⚠️ Sheet import (B6) at risk. Split it into batches or move it to a Supabase function |
| 11 MB Server Action body | ✅ OK; check Hostinger's upload limit |
| App is in a subfolder (`04_Platform-Nextjs-Supabase/crm/web`) | ⚠️ set the root directory in hPanel, or deploy with a build script |
| Server time zone | ⚠️ B2/B3. Always format dates with `Asia/Kolkata` explicitly |
| Google Fonts from the CDN | ✅ works; better to self-host (the website already does) for speed and privacy |
| Memory | ✅ the app is small; add `output: 'standalone'` to cut the size |
| Netlify config still in the repo | ⚠️ remove after the switch so pushes don't rebuild on Netlify |
| Background jobs (SLA, reminders, clean-up) | Use Supabase `pg_cron` / Edge Functions, not the Node server |

---

## 7. UI / UX design review (against enterprise SaaS standards)

**Current state:** a hand-written CSS design system (`globals.css`, about 130 lines) with a navy sidebar, white cards, Inter, a blue accent and dark mode. It is clean and consistent for an internal tool, but it has **no components**: classes are repeated across pages and inline styles are common.

| Area | Now | Gap vs enterprise SaaS | Improve |
|---|---|---|---|
| **Navigation** | Fixed sidebar with 11 links in 4 groups. On mobile the sidebar becomes a wrapped row of links at the top | No icons, no collapse, no breadcrumbs, no global search, no role-based menu, no `aria-current` | Collapsible icon sidebar on desktop; bottom tab bar + "More" sheet on mobile; role-based menus; global search (Ctrl+K) for job number, mobile or customer code; breadcrumbs on detail pages |
| **Typography** | Inter + Noto Sans Telugu from Google, 14 px base, sizes chosen ad hoc (11–24 px) | No type scale; small text (11–12.5 px) is hard to read for counter staff | Type scale tokens (12/14/16/20/24/30); 15–16 px base for forms; self-hosted fonts; tabular figures for money |
| **Colour palette** | Blue accent `#2563EB` on navy | **Does not match the AGS Design Kit** (navy `#0E1B34` + saffron `#C2410C`) used on the website. Status colours exist but aren't systematic | Brand tokens (navy primary, saffron accent used sparingly for main actions); semantic tokens (success/warning/danger/info) with AA contrast; one token set shared with the website |
| **Spacing** | Mostly 10–24 px, many inline `style={{…}}` | No spacing scale; inconsistent gaps | 4-px spacing scale; no inline styles |
| **Tables** | Plain HTML, max 200/300 rows, scroll on small screens | No pagination, sorting, column filters, saved views, sticky header, row actions, bulk actions or column chooser; on mobile they just scroll sideways | A data-table component (TanStack Table, MIT) with server-side pagination and sorting, filter chips, saved views, sticky header; **card layout on mobile**; money right-aligned with tabular figures |
| **Dashboards** | One dashboard for all roles; hand-made CSS bar chart; KPI cards with change vs previous period | Not role-based; charts have no axes, tooltips or screen-reader text; no drill-down; no targets | Separate dashboards (counter / manager / accountant / CEO); Recharts with accessible labels; click a KPI to see the filtered list; targets and SLA % |
| **Responsive layouts** | One breakpoint (900 px) plus one for editors (1,100 px) | Department editors use 6–9 column grids that collapse to 2 columns and become hard to use on a phone | Mobile-first: forms one column, sticky action bar at the bottom, 44 px touch targets |
| **Telugu typography** | Telugu at the same 14 px and 1.5 line height as English; `<html lang="en">`; only weights 400/600 loaded | Telugu letters are taller and need more line height and size; without `lang="te"`, screen readers and line-breaking get it wrong | Telugu +1–2 px and line height ~1.7; wrap Telugu in `lang="te"`; language switch (te/en) stored per user; every label from a translation file (`te.json`/`en.json`); test long Telugu labels in buttons |
| **User experience** | Messages are passed through `?error=` / `?saved=` in the URL; `alert()` in one place; no confirmation before risky actions | No toasts, undo, confirm dialogs, unsaved-changes warning, loading skeletons, keyboard shortcuts, empty-state guidance or inline validation | Toasts; confirm dialogs for money and deletes; inline field errors in Telugu + English; skeleton loading; "next step" buttons on jobs; a counter fast-path (new booking in under 30 seconds) |
| **Accessibility** | Focus ring on inputs only; no skip link | Buttons and links have no visible focus | Target WCAG 2.2 AA: focus rings, labels, contrast checks, keyboard use |

**Recommended approach:** shadcn/ui-style components (copy-in, MIT) + Tailwind CSS v4 tokens built from the AGS Design Kit, Lucide icons and Recharts. The plan already names shadcn/ui and Recharts. Build the component set once (button, input, select, dialog, toast, table, card, badge, tabs, sheet, KPI tile) before the customer portal.

---

## 8. Technical debt

1. No tests at all (unit, RLS or end-to-end) and no CI.
2. No ESLint or Prettier; very long single lines (hard to review).
3. Many `any` types for Supabase results. Generate types with `supabase gen types`.
4. Repeated helpers (`s()`, `paise()`, `go()`) copied into 4 action files.
5. No i18n layer; English strings are hard-coded in JSX.
6. Errors are passed through the URL instead of `useActionState`.
7. Data filtering in JavaScript instead of SQL (B1).
8. Hand-rolled CSV parser (fine for now; test it).
9. Two `netlify.toml` files plus a Netlify plugin.
10. Out-of-date docs (B7, B8).
11. `schema/0001_crm_core.draft.sql` duplicates migration 0001 (history only; label it clearly).
12. No error monitoring or logging.

---

## 9. Recommended development sequence

The master plan's order (P1 → P9) is sound. Two changes are recommended: put **safety first** (P1a) and **design system before customer screens** (P1c).

| Step | Work | Why first |
|---|---|---|
| **P1a – Safety baseline** | Restore Supabase, back up, turn off public sign-ups, `supabase db diff`. Add Vitest + RLS tests (pgTAP or SQL) + ESLint + GitHub Actions CI. Fix S1–S4, S7, S8, B1–B4 in migration 0011 | Every later phase depends on correct money and access rules |
| **P1b – Numbering + settings** | `AGS-<DEPT>-<DDMMYY>-<NNNN>` with 3-letter codes; Settings screen (shop, receipt text); typed Supabase client | Plan P1 |
| **P1c – Design system** | AGS tokens (navy/saffron), components, i18n (te/en), new navigation and layout, data-table, toasts. Restyle existing screens | All new portals reuse it |
| **P1d – Hostinger deploy** | `output: 'standalone'`, IST date formatting, batched import, hPanel guide, `app.agsservices.in`, remove Netlify | Staff go live |
| P2 | Customer portal + separate account types (fixes S3 properly), tracking page, documents with auto-delete (S10) | – |
| P3 | Invoices, UPI QR, quote approval, GST switch, gateway adapter (OFF) | – |
| P4 | Auto-assignment, SLA timers, attendance, role dashboards, branch/department RLS (S6) | – |
| P5–P9 | As in the master plan | – |

Keep the 31 Dec website launch (P0) separate from this work; the platform shouldn't hold it up.

---

## 10. First five actions to start AGS Platform

| # | Action | Who | Notes |
|---|---|---|---|
| 1 | **Confirm the platform restarts now**, alongside the 31 Dec website launch, at `app.agsservices.in` (domain confirmed 2 Dec) | Owner | One answer in chat |
| 2 | **Restore Supabase `ags-staging`** (supabase.com › project › Restore, free). Then Authentication › Sign In / Providers › **turn off "Allow new users to sign up"**. Then Database › Backups: download a backup | Owner (Claude gives click-by-click steps) | Needed before any code runs against it |
| 3 | **Set up the local workspace:** new branch `platform/p1a`, `npm install` in `crm/web`, `.env.local` with the publishable key, confirm `typecheck` and `build` pass, so there is a clean starting point | Claude, after your OK | Installs packages, so it needs your approval |
| 4 | **Add the safety net:** Vitest, ESLint, RLS test script and GitHub Actions CI, with tests for today's behaviour | Claude | No behaviour change |
| 5 | **Migration 0011 security fix** for S1, S2, S4, S7, S8 and bugs B1–B4, tested first on a Supabase branch or local Supabase, then on `ags-staging` | Claude builds, owner approves before it is applied | First real change; version 0.6.2 |

---

| Version | Date | Change |
|---|---|---|
| 1.0 | 10 Dec 2026 | First full repository audit |
