# Changelog

Every AGS change, newest first. Each entry says: what changed, the version, and the chat it came from (see `11_Chat-Records/`).

## 16 Dec 2026 – Migration 0012 applied to Supabase ags-staging

- Owner took a backup and approved. Migration `crm_0012_customer_portal` applied to `ags-staging`.
- Checked there: 3 new tables, row security on every `crm` table, anonymous visitors can run only `track_request`, data unchanged (2 requests, 2 payments).
- A full customer test ran inside a transaction that was undone: new login → customer (not staff); profile; online request `AGS-TTD-161226-0001`; customer sees only their own request and no staff tables; customer note shown; tracking with right / wrong digits; anonymous blocked from the portal; owner not treated as a customer. Nothing was left behind.
- Next for the owner: open sign-ups again, app address, email template, Brevo, Google sign-in (`docs/OWNER_ACTIONS.md` 9–10).

## 16 Dec 2026 – AGS Business OS 0.8.0, phase P2: customer portal "My AGS" (branch `platform/p1`, not deployed)

- **Customer sign-in** at `/portal/login`: Google or a 6-digit email code, no passwords. Telugu first, English switch, disclaimer on every customer page.
- **My AGS** (`/portal`): my requests with steps, updates, charges and receipts; ask for a service online (gets an AGS number, price from the service list, documents list); upload documents (own private folder, consent for each file, deleted 30 days after the request is finished); family members; profile with message consent; privacy requests (copy, correct, delete my data).
- **Public tracking** `/t/<request number>`: request number + last 4 digits of the mobile; shows status and steps only; 5 wrong tries lock it for 15 minutes.
- **Staff side:** new staff are added by email on the Staff page (logins nobody added become customers, not staff – audit S5 fixed); notes on a request can be internal or shown to the customer; customer uploads on the request page; dashboard shows unassigned online requests and a "delete files past their date" button.
- **Database:** migration 0012 (`portal_*` functions, staff invitations, tracking, file rules); every `crm` function closed to the public and granted one by one. Not applied to Supabase yet.
- **Quality:** 62 tests (18 new for the portal), typecheck, lint 0 errors, build. Sign-in and tracking pages checked in the browser (desktop + phone). Docs updated; new owner steps 8–12 in `docs/OWNER_ACTIONS.md`. Chat: `11_Chat-Records/2026-12-16_business-os-p2.md`.

## 15 Dec 2026 – Migration 0011 applied to Supabase ags-staging

- Owner approved after restore and backup. Claude restored `ags-staging`, applied `0011_platform_p1_security_numbering`, and checked it on the real database: department codes (26 departments, 7 new ones off), financial-year codes (2627 / 2728), payments now insert-only for staff, counters read-only. A test booking + payment + refund inside a rolled-back transaction gave `AGS-TTD-151226-0001`, `AGS-RCP-2627-00001`, `AGS-RFD-2627-00001`, and the three blocks (edit paid, over-refund, change number) all worked. Nothing was left behind (2 bookings, 2 payments as before). App version stays 0.7.0. Chat: `11_Chat-Records/2026-12-10_business-os-p1.md`.

## 10 Dec 2026 – AGS Business OS 0.7.0, phase P1 (branch `platform/p1`, not deployed)

- **Safety (migration 0011, tested, not applied to Supabase yet):** paid/refunded amounts change only through payments; payments can't be edited or deleted; refunds limited to money held; double-submit key; staff can't backdate; service charge/discount locked after payment except owner/manager (govt fee stays editable and logged); cash figures own-only for counter staff.
- **New numbers:** requests `AGS-<DEPT>-<DDMMYY>-<NNNN>` per department per India day (old numbers kept); receipts `AGS-RCP-2627-00001`, refunds `AGS-RFD-…`. 7 new inactive departments (Temples, Hotel, Scholarships, Education, EPFO, Land, Vehicle).
- **Fixes:** India time for all dates and the dashboard chart; requests list paged in the database; Sheet import safe for Hostinger's 120 s limit; `/api/health`.
- **Design system:** AGS colours and type as tokens (Tailwind CSS v4), components, Lucide icons, toasts, role-based sidebar + mobile menu, page guard per role, global search (Ctrl+K), Telugu/English switch, self-hosted Inter + Noto Sans Telugu, new login screen, installable app manifest.
- **Quality:** pnpm, ESLint, 44 automatic tests (database + unit), GitHub checks on every push.
- **Docs:** `04_Platform-Nextjs-Supabase/crm/docs/` (10 files incl. OWNER_ACTIONS). Chat: `11_Chat-Records/2026-12-10_business-os-p1.md`.

## 10 Dec 2026 – AGS Platform repository audit v1.0

- New `01_Plans-Docs/AGS-PLATFORM-AUDIT_v1.0.md`: read-only audit of the pro CRM 0.6.1 before it becomes AGS Platform. Covers architecture and versions, 36 features classified (working / partial / missing / security review / redesign), 12 security findings (main ones: money columns on jobs and payments editable by staff, every sign-up becomes a staff row, refunds not limited, bulk full-ID export), 8 bugs (IST dates, jobs list cut at 300), database review, Hostinger Node.js fit (compatible after small changes), enterprise UI/UX review (navigation, type, AGS colours, tables, dashboards, Telugu typography), technical debt, recommended order (safety pass first) and the first five actions. No code changed. Chat: `11_Chat-Records/2026-12-10_platform-repository-audit.md`.

## 2 Dec 2026 – AGS Platform master plan v1.0

- New `01_Plans-Docs/AGS-PLATFORM-MASTER-PLAN_v1.0.md`: pro CRM comes off hold as **AGS Platform** (app.agsservices.in) – request numbers AGS-DEPT-DDMMYY-NNNN, advanced tracking + SLA, auto-assignment, billing (UPI QR free; gateway OFF switch), dashboards for customer/partner/employee/manager/accountant/admin/CEO, notifications (free channels first; paid WhatsApp/SMS OFF), service knowledge cards, licence rules, phases P0–P9 with Claude Code prompts.

## 2 Dec 2026 – One-file website preview

- `02_Website-WordPress/preview/AGS-Website-Preview.html`: all 19 pages of the website (AGS Theme 1.0.0 + Site Kit 1.0.0) in one offline HTML file – open it in any browser, click the menu to move between pages. Sample contact details; forms work only on the live site. Built from the tested WordPress pages by `build_preview.py`.

## 2 Dec 2026 – AGS Theme 1.0.0 + AGS Site Kit 1.0.0 (website ready to deploy)

- **AGS Theme 1.0.0** (`02_Website-WordPress/ags-theme`, zip in `releases/`): GeneratePress child theme – navy + saffron design kit, self-hosted Inter + Noto Sans Telugu, departure board `[ags_board]`, bilingual header/footer, policy footer menu, floating WhatsApp, styles for all AGS Core screens.
- **AGS Site Kit 1.0.0** (`02_Website-WordPress/ags-site-kit`): Tools → AGS Site Setup (19 pages, menus, 25 online-service departments, settings in one click); Settings → AGS Site Kit (business details); Google sign-in (OAuth 2.0 + PKCE) + email login/sign-up (`[ags_account]`); legal pages (Privacy – DPDP Act 2023/Rules 2025, Terms, Refund, Disclaimer, Copyright, Cookies, Partner Terms, Grievance); SEO schema (LocalBusiness, services, FAQ), noindex on private pages; security hardening; "Provider" → "Partner"; disclaimer above AGS Core forms.
- Tested on WordPress 6.8.3 (SQLite): setup, all pages 200, Google start/forged-callback, schema JSON valid, headers, no PHP errors. Two bugs found and fixed during testing (old category children kept; author-scan leak).
- New guide `01_Plans-Docs/AGS-WEBSITE-INSTALL-GUIDE_v1.0.md`.

## 2 Dec 2026 – Website on Hostinger plan v1.0

- New `01_Plans-Docs/AGS-WEBSITE-HOSTINGER-PLAN_v1.0.md`: pin-to-pin hPanel setup for `agsservices.in` (WordPress on the Business plan, separate from adyzio.com), AGS Design Kit (navy + saffron, one style for website and all apps), bilingual page content, website ↔ Sheet CRM integration, Claude Code prompts A–E, testing and launch.
- Scope now follows Sheet v4 (online/CSC services); staff/admin app = Sheet CRM at `staff.agsservices.in`. Domain spelling to confirm (agsservices.in vs agservices.in).

## 24 Nov 2026 – AGS Services Master 4.0.0 released (Sheet edition, Steps 3–5)

- **Money:** every payment gets a receipt number (R-yyMM-0001), every refund an RF number, in a new **Payments** tab (mode, staff). Receipt shows the receipt number.
- **Finance (new tab):** Expense, Purchase, Investment, Other income, Owner withdrawal, Wallet top-up, with categories (rent, electricity, salaries, paper & ink, equipment …), bill link. Staff can add only their own expenses.
- **Profit & loss:** income (service charges on finished work + other income) − costs (expenses + purchases); investment recovered %; daily / weekly / monthly / quarterly / yearly table + chart; Excel download of P&L and receipts.
- **Wallets:** IRCTC / AEPS / CSC balances (opening + top-ups − fees of jobs paid from the wallet), low-balance alert in the work queue.
- **Cash closing (new tab):** per staff per day – cash in, cash out, should have, counted, difference.
- **Business dashboard:** slicers (Today, Week, Month, Quarter, Financial year, Year, All, Custom range; service line; department; staff), money KPIs (received, refunded, earned, costs, net profit / loss, refunds pending), work KPIs (jobs, completed, failed + amount, open, overdue, new customers), ▲▼ vs previous period, earned-vs-costs chart with profit line, earned by department, failed jobs & refunds, staff performance, top services, payment modes, by department.
- **My work (Staff home):** own open tasks (late in red), done / failed / pending, earned for AGS, cash today, close my cash, add expense. Menus follow the role (Staff do not see dashboard, finance or reports).
- **Guide PDF v4** (15 pages, new screenshots, roles table, finance and dashboard how-to, upgrade note); release zip `12_Services-Master-Sheet/releases/AGS-Services-Master-v4.0.0.zip` (includes TTD Assistant 2.0.0).
- Tests: receipts / refunds / corrections, finance rules, cash closing, staff-only data. TTD extension tests pass.

## 24 Nov 2026 – Sheet edition 4.0.0, Step 2 of 5 (logins, auto-assign, Google Contacts)

- **Staff logins:** each person has a login ID + password (6+ characters, stored hashed). The Admin sets a default password; the person must choose their own at first login (and after a reset). Login by ID or name. Last login shown. The Admin cannot remove their own Admin role.
- **Auto-assign:** a new job goes to the least busy active Staff member who works on that department (then Manager, then whoever entered it). "Works on" departments per staff. Manager / Admin can change the person ("change" link on the job). Jobs record who entered them.
- **New mobile → new customer** automatically when a job is saved.
- **Google Contacts:** every new customer mobile is saved to the shop's Google Contacts under the label "AGS Customers" (one contact per mobile; free Google People service; asks permission once). Settings has a button to add existing customers. Can be switched off (`contactsSync` = No).
- Tests: login ID, forced change, short password refused, auto-assign, auto-customer, contacts, Viewer read-only, Manager limits, masked IDs.

## 24 Nov 2026 – Sheet edition 4.0.0, Step 1 of 5 (services, customers, roles)

- **All online services:** 26 departments, about 156 online / CSC services plus TTD (new: Temples, Hotels & Stays, Land & Property, Farmers, Education, PF & Employment, Health; more in Train, Bus, Passport, Certificates, RTO, Tax, Banking, Bill Payments, Counter). No home / third-party services (delivery, plumber, electrician). Existing sheets get the new services once, automatically; nothing you deleted comes back twice.
- **New "booking" type** for Temples and Hotels & Stays: Booked / Not booked buttons, its own Telugu + English WhatsApp and SMS messages, reminder, receipt labels.
- **Customer 360:** name in Telugu, message language, WhatsApp / SMS / call consent (date saved), tags, Drive documents-folder link; profile shows total billed, paid and balance due.
- **Staff roles:** Admin, Manager (can delete and run reminders; cannot change users, settings or API key), Staff, Viewer (view only). Only Admin / Manager receive full ID numbers; others see the last 4 digits.
- Old 3.0.0 code kept in `99_Archive/12_Services-Master-Sheet/v3.0.0/`. 

## 24 Nov 2026 – Focus decision

- Pro CRM 0.6.1 **on hold** (`04_Platform-Nextjs-Supabase/crm/ON-HOLD.md`); everything stays in GitHub, Drive and Supabase.
- Next: **Sheet edition v4** – complete CRM in Google Sheets + Apps Script, built one part at a time.

## 21 Nov 2026 – AGS TTD Assistant 2.0.0 (works with the pro CRM)

- **Extension 2.0.0** (`13_TTD-Assistant-Extension/releases/ags-ttd-assistant-v2.0.0.zip`): sign in with your CRM staff login (password not stored), pending TTD bookings from the CRM, tick devotees for autofill, pull devotees, save Booked / Not booked / Lucky dip / Paid-no-ticket with ticket no, date, slot, amount, TTD login; Telugu / English WhatsApp message filled from the CRM templates; message logged in the booking timeline. Old Google Sheet link still works. Renamed "AGS TTD Assistant".
- **Database (migration 0010, applied):** `ttd_devotees` gives TTD autofill details including the full photo ID number – only to owner / manager / counter / agent, only customers with an open TTD booking (and family) unless owner/manager asks for all, every pull written to the change log.
- Simulated-CRM test for the extension connector (`ttd-assistant/test/crm-sync.test.js`).

## 18 Nov 2026 – CRM live; 0.6.1 fixes

- **Live:** CRM online (Netlify), owner login, `crm` schema exposed, 96 templates loaded, first bookings and payments made by the owner.
- **Fix:** Create booking, Add payment, Save customer and Close my day buttons lock while saving (two identical bookings were created by a double click).
- **Hosting:** `netlify.toml` with the Next.js runtime (fixed "page not found"); `main` now equals the CRM branch; SETUP-GUIDE has steps for running the CRM on the owner's Hostinger **Business Web Hosting** (Node.js Web App) at `crm.agservices.in`.

## 14 Nov 2026 – Pro CRM Phase 1f: dashboard, reports, import, guides (CRM 0.6.0) – Phase 1 complete

Chat: `11_Chat-Records/2026-11-11_ags-services-master-crm.md`

- **Dashboard:** Today / This month / Last month / 3 months with change vs the period before; money received (net), service income, new bookings, completed with success rate, open work, money due; money by service line (last 6 months, stacked bars); work queue (refunds to give, past expected date, money due, ready to collect, next 2 days); by department; staff (created, done, open, collected); "cash not closed today" warning.
- **Reports:** any date range – by service, daily income; CSV downloads of bookings, receipts & refunds, customers (customers: owner / manager only).
- **Import from Sheet edition:** Customers and Bookings tabs as CSV; same booking numbers kept, statuses become steps, money and refunds become payments on the original dates, ID numbers checked and encrypted; safe to run twice.
- **Database (migrations 0008–0009, applied):** dashboard and report summaries (row security still applies), booking numbers skip numbers already taken (imported).
- **Guides:** `crm/STAFF-GUIDE.md` (daily use) and `crm/SETUP-GUIDE.md` (free hosting now on Netlify, first-time steps).

## 14 Nov 2026 – Pro CRM Phase 1e: accounts (CRM 0.5.0)

Chat: `11_Chat-Records/2026-11-11_ags-services-master-crm.md`

- **Receipts:** printable Telugu + English receipt for every payment and refund (A4 / A5 / 80 mm thermal, or Save as PDF): shop details, receipt no, booking, service, journey / PNR / application no, fee and our charge shown separately, paid now, total paid, balance, amount in words, receipt note, IRCTC agent ID on travel receipts, and the line "AGS is an independent private service, not a government service".
- **Accounts page:** day book for any date (every receipt and refund with links), totals by payment mode and by staff, **cash closing** per staff (system works out expected cash, staff enter what they counted, difference shown).
- **Portal wallets page:** IRCTC / TTD / AEPS / recharge accounts (no passwords stored), balance, top-ups, usage linked to bookings, monthly booking limit warning.
- **Database (migration 0007, applied):** receipt numbers R-2611-0001 and refunds RF-2611-0001, expected-cash function, wallet balance view, change log on cash closings and wallets, receipt wording setting.

## 13 Nov 2026 – Pro CRM Phase 1d: jobs engine (CRM 0.4.0)

Chat: `11_Chat-Records/2026-11-11_ags-services-master-crm.md`

- **New screens:** bookings list (Open / Past expected date / Done / Not done / Cancelled / All, assigned to me, department filter, search by booking no, PNR or application no); new booking for any department (find customer by number or mobile, or add a new one; service with automatic fee and charge; department form fields; devotees / passengers; payment received; assign to staff); booking page (move to any workflow step, details and result fields, assignment, payments, timeline, message for the step in Telugu / English, WhatsApp / SMS).
- **Free messaging:** the step's message is filled in and opens in the staff member's WhatsApp or SMS app; "I sent it" records it. Automatic sending stays a paid add-on, switched off.
- **Database (migration 0006, applied):** booking numbers per department prefix and month (TTD-2611-0001, TRV-…, AGS-…, QS-…), first step set automatically, timeline of creation / step / assignment / payment, paid and refunded kept equal to the payments, change log on payments and deleted bookings, shop details setting.
- **Templates:** the 96 Telugu / English WhatsApp and SMS templates of Sheet edition 3.0 ship inside the app (`web/src/lib/default-templates.json`); the owner loads them once with a button on the Bookings page.

## 12 Nov 2026 – Pro CRM Phase 1c: departments, services, workflows, form fields (CRM 0.3.0)

Chat: `11_Chat-Records/2026-11-11_ags-services-master-crm.md`

- **New screens:** departments overview (grouped by TTD / Travel / Applications / Counter, with "services without fee" warnings) and a department editor: department name / Telugu name / number prefix / on-off; services and prices (fee, our charge, per, usual days, documents, on-off, add new); workflow steps (order, name, Telugu, result, message to prepare; add / delete – blocked while bookings sit at a step); form fields (label, Telugu, type, list choices, asked at booking or when done, must-fill).
- **Database (migration 0005, applied):** 118 default workflow steps (same steps and messages as Sheet edition 3.0), default form fields for TTD, travel, applications and counter work, change log on departments, services and steps.
- Only the owner or a manager can change these (database rules + screen).

## 12 Nov 2026 – Pro CRM Phase 1b: Customer 360 (CRM 0.2.0)

Chat: `11_Chat-Records/2026-11-11_ags-services-master-crm.md`

- **New screens:** customer list with search (name, mobile, customer no), new / edit customer, customer profile (details, consent, ID documents, family members, private documents, history, free WhatsApp and call buttons).
- **Database (migration 0004, applied):** automatic customer numbers C00001…; ID numbers encrypted with a key kept in Supabase Vault, only the last 4 digits shown; full number visible to owner / manager only, every reveal logged; change log for customers and families; private file store `crm-files` (10 MB per file, 5-minute links).
- **Checks:** Aadhaar check-digit (Verhoeff) and PAN format validation, 10-digit mobile check, duplicate warning (same name + mobile), consent date saved (DPDP Act).

## 12 Nov 2026 – Pro CRM Phase 1a: foundation (free plan)

Chat: `11_Chat-Records/2026-11-11_ags-services-master-crm.md`

- **New app:** `04_Platform-Nextjs-Supabase/crm/web/` – Next.js 15 CRM **0.1.0**: staff login, role-aware layout (clean navy design), dashboard with live counts, departments & services, staff & roles (owner switches staff on and sets roles). Customers and jobs screens are placeholders for Phases 1b–1d.
- **Database:** Supabase `ags-staging` restored (free). Migrations `crm/supabase/migrations/0001–0003` applied: own `crm` schema (no clash with hub tables), 28 tables, row security on all of them (70 rules), first login becomes owner, encrypted ID column hidden from browsers, 19 departments and 75 starter services from Sheet edition 3.0.
- **New guide:** `crm/SETUP-GUIDE.md` – free setup: expose `crm` schema, owner login, free Cloudflare Pages hosting, keep-awake note.
- **Decision:** ₹0 budget – everything on free plans; paid features (WhatsApp API auto-send, SMS, auto-calls, AI voice) built as switches that stay off.

## 11 Nov 2026 – AGS Services Master: Sheet v3.0, TTD Assistant split, pro CRM plan

Chat: `11_Chat-Records/2026-11-11_ags-services-master-crm.md`

- **New product folder:** `12_Services-Master-Sheet/` – AGS Services Master **3.0.0** (Google Sheet + Apps Script CRM for all departments: TTD, travel, applications, quick sale, receipts, reports, Telugu/English messages, clean navy dashboard) with source, demo, tests, illustrated PDF guide and `releases/AGS-Services-Master-v3.0.0.zip`.
- **New product folder:** `13_TTD-Assistant-Extension/` – AGS TTD Assistant Chrome extension **1.5.0** kept as its own product (source + `releases/`).
- **New plan:** `01_Plans-Docs/AGS-SERVICES-MASTER-CRM-PLAN_v1.0.md` – pro CRM on Next.js + Supabase: modules, roadmap, costs, legal rules, open decisions.
- **New draft:** `04_Platform-Nextjs-Supabase/crm/schema/0001_crm_core.draft.sql` (not applied) and `crm/README.md`.
- **Changed:** test data in the Sheet edition uses clearly fake ID numbers.

## 4 Nov 2026 – One project in 3 places, with versions

Chat: `11_Chat-Records/2026-11-04_three-place-sync-and-versioning.md`

- **New:** same numbered folder structure (`00`–`11`, `99`) on the computer, GitHub and Google Drive.
- **Moved (history kept):** `docs/` → `01_Plans-Docs/`, `apps/ags-core-plugin/` → `02_Website-WordPress/`, `apps/whatsapp-site/` → `03_WhatsApp-Site/`, `apps/platform/` → `04_Platform-Nextjs-Supabase/`.
- **New code:** AGS Core plugin **1.0.0** source (`02_Website-WordPress/ags-core/`, copied from ABD-Innovations repo `plugins/ags-core`, checked file-by-file against the Drive zip) + `releases/ags-core-1.0.0.zip`.
- **New code:** WhatsApp single-page site **1.0.0** (`03_WhatsApp-Site/index.html`, from Drive, 23 Oct). Contains only placeholder phone/email.
- **New docs:** `AGS-CORE-GUIDE.md`, `PROJECT-STATUS.md`, `PLANNER-TASKS.md` (26 tasks), `DECISIONS.md`, `VERSIONS.md`.
- **New:** `11_Chat-Records/` with a summary of every AGS chat so far (4 chats + this one).
- **Changed:** Go-Live Plan **v1.0 → v1.1** (new file locations only; steps and dates unchanged). v1.0 kept in `99_Archive/01_Plans-Docs/`.
- **Changed:** `README.md` (3 places, folders, version rules, update routine), `.gitignore` (blocks private folders), `CLAUDE.md` (sync routine).
- **Replaced:** 4 placeholder READMEs (`apps/*/README.md` saying "Code for this app will be added here." and the old `docs/README.md` index) by new READMEs in the numbered folders. Old copies stay in GitHub history (commit `fa1fab0`). Nothing else removed.

## 4 Nov 2026 – Local project folder created

Chat: `11_Chat-Records/2026-11-04_project-folder-setup.md`

- **New:** `D:\ABD Innovations\Adithya Group of Services` set as the master project folder, with folders `00`–`11`, `99`.

## 31 Oct 2026 – Go-live plan added

Chat: `11_Chat-Records/2026-10-31_website-implementation-plan.md`

- **New:** Go-Live Plan **v1.0** – launch 31 Dec 2026 (soft launch 14 Dec): WordPress + AGS Core as the main site, WhatsApp page as backup, Next.js hub moved to Phase 2.
- **Changed:** `README.md` and docs index link to the plan.

## 31 Oct 2026 – Repo set up

Chat: `11_Chat-Records/2026-10-31_github-repo-setup.md`

- **New:** repo structure, `README.md`, `.gitignore` (blocks secrets, `.env`, build files, personal data), `CLAUDE.md` (working rules).

## Before 31 Oct 2026 – builds made earlier (recorded here for history)

- 27 Oct 2026: AGS Core plugin **1.0.0** built (zip in Drive; source in ABD-Innovations repo).
- 23 Oct 2026: WhatsApp single-page site **1.0.0** built (Drive).
- Sep–Oct 2026: Next.js + Supabase platform built to staging (`ags-staging`, 14 migrations); release check NO-GO.
