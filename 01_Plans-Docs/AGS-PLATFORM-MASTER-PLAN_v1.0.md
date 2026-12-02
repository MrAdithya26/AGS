# AGS Platform – Master Plan (advanced system)

**Version 1.0 · 2 Dec 2026 · Owner: Adithya**
Goal: turn AGS from a "sample website" into a full service-centre platform with tracking, billing, auto-assignment, dashboards for every role, automatic messages, payments and expert service knowledge for every service.

---

## 1. The decision: build it on the pro CRM

| Option | Verdict |
|---|---|
| WordPress + AGS Core | Good for the **public website** only. Too limited for billing, workflows, role dashboards and automation. |
| Sheet CRM v4 (Apps Script) | Good for a **single counter today**. Slow and fragile with many users, customers and partners. No real customer or partner logins. |
| **Pro CRM (Next.js + Supabase, `04_…/crm`, v0.6.1)** | ✅ **Use this.** It already has jobs + auto numbers, workflow steps, staff roles, payments/receipts/refunds, wallets, cash closing, dashboards, audit log, message templates and automations tables, the TTD Assistant link and Sheet import. |

**So:** the pro CRM comes off hold and becomes **AGS Platform 1.0**.

| Address | What | Who |
|---|---|---|
| `agsservices.in` | Public website (WordPress, already built). The "Request" and "Track" buttons go to the platform. | Everyone |
| `app.agsservices.in` | **AGS Platform** (Next.js app on Hostinger Node.js, Business plan, ₹0 extra) | Customers, partners, employees, managers, admin, CEO |
| Supabase (Mumbai region) | Database, logins, files, automations | – |
| Sheet CRM v4 | Kept as offline backup / export only | – |

---

## 2. What you get

### 2.1 Request number – `AGS-TTD-021226-0001`
- Format **`AGS-<DEPT>-<DDMMYY>-<NNNN>`**. The 4-digit number restarts every day for each department (`AGS-PAN-021226-0001`, `AGS-TTD-021226-0002` …).
- Department codes: TTD, TMP (temples), TRN, BUS, FLT, HTL, ADH, PAN, PSP, CRT, RAT, SCH, FRM, HLT, EXM, EDU, EPF, TAX, INS, BNK, BIL, RTO, LND, VEH, CTR, OTH.
- Created by the database (no duplicates, even when 2 staff save at the same second). Printed on receipts, sent in every message, shown as a QR on the receipt for tracking.
- Invoice/receipt numbers are separate: `AGS-INV-2627-00001` (financial year) and `AGS-RCP-…`, which is what accounts need.

### 2.2 Advanced tracking
- Every request has **steps** from its service workflow. Example for TTD: Received → Documents checked → Slot booked → Payment done → Ticket sent → Closed.
- **Timeline** with who did what and when; files attached at each step (ticket PDF, acknowledgement).
- **SLA timers:** each service has a promised time. Requests turn amber, then red, before they go late, and the manager is alerted.
- **Customer tracking page** `app.agsservices.in/t/AGS-TTD-021226-0001` (number + phone or OTP). Shows steps, the current status in Telugu + English, the expected date, and the documents still needed.
- **Govt application tracking:** store the portal's own application number (e.g. a certificate application ID) and a "next check date". Staff get a daily list of applications to re-check on the portal, and the customer is updated.

### 2.3 Automatic work assignment
Rules, in this order:
1. **Skill:** only employees allowed for that department (e.g. only certified operators get Aadhaar work).
2. **Present today:** attendance or check-in.
3. **Least open work:** fewest open requests, weighted by service size.
4. **Round-robin** as the tie-breaker.
5. **Partner requests** go to the partner's linked branch or employee.
6. If nobody fits, it goes to the manager's queue with an alert.

The manager can re-assign with one tap. Every assignment is logged.

### 2.4 Billing and payments
- **Price list per service:** official fee (pass-through) + AGS service charge + optional urgent charge. Partner commission % per service.
- **Quote → customer approves (link/OTP) → invoice → payment → receipt.** All automatic, with PDF receipt + QR.
- **GST:** an invoice shows GST only after you register for GST (a setting). Until then, receipts say "not registered under GST".
- **Payment modes:**
  - **UPI QR / UPI link (free, ₹0 fee):** a dynamic QR with the exact amount and the request number in the note. The customer pays from any UPI app. Staff mark it paid with the UTR, or the bank SMS/statement is matched.
  - Cash at the counter, partner wallet, customer advance balance.
  - **Payment gateway, for automatic confirmation:** e.g. Razorpay, Cashfree or PhonePe PG. 💰 **Charges a fee on every transaction and needs business KYC (Udyam/bank account).** Built in as a switch that stays OFF until you approve.
- **Refunds, cash closing, wallets (IRCTC/AEPS/portal balances), expenses, P&L:** already in the CRM; they move to the new dashboards.
- **Partner commission:** calculated automatically on paid + completed requests, with a weekly statement, marked as paid with the UTR.

### 2.5 Dashboards (one login, each person sees their own)

| Role | Main screens |
|---|---|
| **Customer** | My requests (live steps), pay now (UPI QR), invoices/receipts download, upload documents, family members (book for parents), saved devotee/traveller details, notifications, profile and consent, delete-my-data request |
| **Partner** | Add request for a customer, my referred requests + status, commission earned/paid, wallet, my partner link and QR poster, statements |
| **Employee** | My work queue (sorted by SLA), today's check-ins, step-by-step checklist for each service, documents, collect payment, my cash closing, my performance |
| **Manager / Branch head** | All work, unassigned queue, re-assign, SLA breaches, staff attendance, cash closing approval, refunds approval |
| **Accountant** | Invoices, receipts, refunds, wallets, expenses, GST-ready export, partner payouts, day book |
| **Admin** | Users and roles, services and prices, workflows, message templates, automation rules, settings, audit log, backups |
| **CEO (owner)** | One-screen business view: today/month revenue, profit, requests by department, top services, SLA %, staff ranking, partner ranking, customer growth, complaints, cash in hand vs bank, trends and targets |

Security: every screen is protected by database rules (RLS). A customer can only ever see their own data, and a partner only their referrals. Full Aadhaar numbers are never shown (last 4 digits only).

### 2.6 Automatic messages and OTP

| Event | Customer gets | Staff/partner gets |
|---|---|---|
| Request created | Number + tracking link | New-work alert to the assigned employee |
| Quote ready | Amount + approve link | – |
| Payment received | Receipt PDF | Accountant |
| Step changed / documents needed / completed | Status + next step | Partner (if referred) |
| Late (SLA) | – | Manager |
| Login / sensitive change | OTP | – |

**Channels, free first:**

| Channel | Cost | How |
|---|---|---|
| **Email** (with OTP) | ₹0 | Your own Gmail/Workspace SMTP or a free email-API plan, through Supabase Auth |
| **In-app + browser push notifications** | ₹0 | The platform works as an installable app (PWA) |
| **Telegram** (staff/partners) | ₹0 | Bot (already used by AGS Core) |
| **WhatsApp – one-tap send** | ₹0 | The message is ready-made; staff tap "Send on WhatsApp" (wa.me link). Not fully automatic. |
| **Google login** | ₹0 | Supabase Auth |
| 💰 **WhatsApp – fully automatic** | **Paid per message** (Meta WhatsApp Cloud API; needs Meta business verification) | Switch, OFF until approved |
| 💰 **SMS OTP** | **Paid per SMS + DLT registration** (TRAI rule) | Switch, OFF until approved |

> 💰 **Warning 1:** fully automatic WhatsApp and SMS OTP **cannot be free**. Meta and the telecom companies charge for every business message.
> 💰 **Warning 2:** a payment gateway charges a fee on every payment. UPI QR without a gateway is free but needs one tap from staff to confirm.
> 💰 **Warning 3:** nothing paid will be switched on without your written OK in chat. Launch fully free (email OTP, Google login, one-tap WhatsApp, UPI QR) and add paid channels when income allows.

### 2.7 Expert service knowledge (built into every service)
Each of the ~110 services gets a **service card**, shown to customers (simple Telugu + English) and to staff (as a checklist):
- What it is · who is eligible · **documents needed** (with "original / copy / both")
- **Official fee** (with source link + "last checked" date) and AGS charge
- Steps and **where it's done** (official portal / authorised centre)
- **Usual time** · **common rejection reasons and how to avoid them**
- **What AGS can and cannot do legally** (see 2.8)
- Related services ("Got PAN? Link it to Aadhaar")

Cards are filled from **official sources only** (UIDAI, NSDL/UTIITSL, Passport Seva, TTD, IRCTC, APSRTC, EPFO, AP/TS department portals) and re-checked every 3 months. The admin screen shows cards that are overdue for checking.

### 2.8 Senior-operator rules (what licences each service needs)
These protect AGS legally. The platform blocks a service from going live until the matching licence is recorded.

| Service | Needs | Without it |
|---|---|---|
| Train tickets for customers (commercial) | **IRCTC authorised agent licence** (through a principal service provider). Booking on personal IDs for customers is an offence under the Railways Act. | Show "help & guidance only" |
| Aadhaar enrolment / biometric update | **UIDAI-registered enrolment centre + certified operator** | Only download e-Aadhaar, online address update, appointment booking |
| Insurance sales | **IRDAI POSP licence** (or an agent licence) linked to an insurer/broker | Show "renewal help only", no selling |
| AEPS / banking / money transfer | Registered **BC / AEPS agent** with a bank or fintech | Hide service |
| CSC services and the "CSC" name | **CSC VLE ID** | Don't use the CSC name |
| PAN (NSDL/UTIITSL agent route) | Agent/franchise registration | Use the public online forms with the customer |
| Vehicle/RTO | Online Parivahan services only; agent rules differ by state | No in-person RTO agent claims |
| Passport | Online application help only (no "agent" claims) | – |

Admin → **Licences** stores each licence: number, expiry date (with a reminder) and document. All copies stay off GitHub.

### 2.9 Also included (the "many more")
- **Customer 360 + families:** one customer, many family members and devotees, documents vault with consent and auto-delete.
- **Appointments:** book a counter time slot. Aadhaar-centre and passport appointment reminders.
- **Renewal reminders (repeat income):** vehicle insurance, health insurance, DL renewal, FASTag, pension life certificate, PM-KISAN eKYC, scholarship windows, ITR due date. These are sent automatically, using the free channels.
- **Notification calendar** of exam, job and scheme last dates (shared with Adithya Info Hub research).
- **Feedback + rating** after each request; complaints go to the grievance queue (48-hour acknowledgement).
- **Multi-branch ready:** branch field everywhere, a branch dashboard, and partners as mini-branches.
- **Exports:** Excel/PDF reports, a GST-ready sales register, partner statements.
- **Backups:** nightly database export to private Google Drive (free).
- **Telugu-first UI:** every customer screen in Telugu + English.

---

## 3. Free and open-source building blocks (GitHub)

| Need | Use | Cost |
|---|---|---|
| App framework | Next.js (already used) | Free (MIT) |
| Database, auth, files, OTP email, Google login | Supabase | Free plan; 💰 Pro plan is a monthly fee – only when you choose daily backups or more space |
| UI parts | shadcn/ui-style components (copy-in, MIT) | Free |
| Charts for dashboards | Recharts (MIT) | Free |
| PDF invoices/receipts | `@react-pdf/renderer` (MIT) | Free |
| QR codes (UPI, tracking) | `qrcode` (MIT) | Free |
| Excel export | SheetJS community edition | Free |
| Background jobs (SLA, reminders) | Supabase `pg_cron` + Edge Functions | Free plan limits |
| Email | Your SMTP / free email-API tier | Free |
| WhatsApp Cloud API client | Meta's official API (no third-party paid tools) | 💰 per message |

Full open-source billing apps (e.g. Invoice Ninja, Crater) were checked. They would be a second system to run, so billing is built **inside** the platform, using the CRM's existing payments tables.

> Supabase free projects **pause after 7 days with no use**. A live business uses it daily, so this is fine, but don't leave it idle.

---

## 4. Roadmap (one phase per Claude Code session, ~1 week each)

| Phase | Work | Launch impact |
|---|---|---|
| **P0 (now → 31 Dec)** | Launch the **website already built** (WordPress) + Sheet CRM. Collect real requests. **Do not wait for the platform.** | Live on 31 Dec |
| **P1** | Restore Supabase `ags-staging`, upgrade CRM to Platform 1.0 base: new request number `AGS-DEPT-DDMMYY-NNNN`, AGS design kit, deploy to `app.agsservices.in` on Hostinger | Staff use it |
| **P2** | Customer portal + login (Google, email OTP), tracking page, documents upload, family | Customers log in |
| **P3** | Billing: price list, quote → invoice → UPI QR → receipt PDF, refunds, GST switch | Paid work |
| **P4** | Auto-assignment + SLA timers + manager/employee dashboards + attendance | Team scale |
| **P5** | Partner portal + commission + statements | Partners |
| **P6** | Notifications engine: email + push + Telegram + one-tap WhatsApp; templates in Telugu; paid WhatsApp/SMS switches (OFF) | Auto updates |
| **P7** | CEO + accountant dashboards, reports, exports, backups to Drive | Control |
| **P8** | Service knowledge cards (~110 services, official sources), licences module, renewal reminders | Expertise |
| **P9** | Website switch: WordPress Request/Track → platform; Sheet data import; full test; Platform 1.0 release | Single system |
| Later | Payment gateway (after KYC), automatic WhatsApp (after approval), mobile app store version, more branches | – |

Realistic target: **Platform 1.0 by end of February 2027**, working 1–1.5 hours a day. Launch the simple website on 31 Dec first; real customer feedback will improve every phase.

---

## 5. Claude Code prompts (paste one per session, in order)

**Common header (paste at the top of every prompt):**
```
Repo MrAdithya26/AGS. Read CLAUDE.md, 01_Plans-Docs/AGS-PLATFORM-MASTER-PLAN_v1.0.md and 04_Platform-Nextjs-Supabase/crm/README.md + ON-HOLD.md.
Rules: free tools only; paid features (WhatsApp Cloud API, SMS, payment gateway) built as OFF switches; no secrets or personal data in git; RLS on every table; Telugu + English UI; AGS design kit (navy #0E1B34, saffron #C2410C); mobile-first. Tests must pass. Update VERSIONS.md, CHANGELOG.md, 11_Chat-Records, commit and push. Explain what the owner must do in simple steps at the end.
```

**P1:** `Phase P1: take the CRM off hold as "AGS Platform". Change job numbering to AGS-<DEPT>-<DDMMYY>-<NNNN> (daily counter per department code, Asia/Kolkata, concurrency-safe, migration + tests), department codes from plan 2.1. Apply the AGS design kit. Prepare Hostinger Node.js deployment at app.agsservices.in (Business plan limits: 120 s requests, no WebSockets) with a step-by-step hPanel guide. Version 0.7.0.`

**P2:** `Phase P2: customer portal (plan 2.5 Customer row): Supabase Auth with Google + email OTP, customer role and RLS so customers see only their own requests, tracking page /t/<number> (number + phone/OTP), document upload with consent and auto-delete after 30 days of completion, family members. Telugu + English. Version 0.8.0.`

**P3:** `Phase P3: billing (plan 2.4): service price list, quote → customer approval → invoice (AGS-INV-<FY>-<NNNNN>) → payment → receipt PDF with QR; UPI dynamic QR/link (upi://pay with pa, pn, am, tn=request number) and staff "mark paid with UTR"; refunds; GST on/off setting; payment-gateway adapter interface with Razorpay/Cashfree implementations behind an OFF switch. Version 0.9.0.`

**P4:** `Phase P4: auto-assignment engine (plan 2.3), SLA per service with amber/red states and manager alerts (pg_cron), attendance check-in, employee and manager dashboards (plan 2.5). Version 0.10.0.`

**P5:** `Phase P5: partner portal (plan 2.5 Partner row): partner role + RLS, add request for customer, referral link/QR, commission rules per service, weekly statements, payout marking. Version 0.11.0.`

**P6:** `Phase P6: notifications engine (plan 2.6): event → template (Telugu + English) → channels. Free channels working: email (SMTP), web push (PWA), Telegram, one-tap WhatsApp wa.me links in staff screens. WhatsApp Cloud API and SMS (DLT) adapters built but OFF. Customer consent per channel (DPDP). Version 0.12.0.`

**P7:** `Phase P7: CEO and accountant dashboards (plan 2.5) with Recharts, targets, trends; reports and Excel/PDF exports; GST-ready sales register; nightly backup export to private Google Drive. Version 0.13.0.`

**P8:** `Phase P8: service knowledge cards for every service (plan 2.7) using only official sources with link + last-checked date; staff checklist view; licences module with expiry reminders and service blocking (plan 2.8); renewal reminders (plan 2.9). Version 0.14.0.`

**P9:** `Phase P9: point agsservices.in Request/Track to the platform (keep WordPress as marketing site), import Sheet CRM data, end-to-end tests for every role, release AGS Platform 1.0.0.`

---

## 6. Must-dos before customers use the platform
- Service-rules clearance for your government job (Go-Live Plan W1 step 1): the business owner name goes everywhere.
- Licences per plan 2.8. Until then, the platform shows those services as "guidance only" or hides them.
- Privacy policy updated for customer accounts, documents vault and notifications (Site Kit pages + platform).

| Version | Date | Change |
|---|---|---|
| 1.0 | 2 Dec 2026 | First master plan for the advanced platform |
