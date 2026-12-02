# AGS Website on Hostinger – complete setup, design and integration plan

**Version:** 1.0 · **Date:** 2 Dec 2026 · **Owner:** Adithya
**Domain:** `agsservices.in` · **Server:** Hostinger **Business** plan (same account as `adyzio.com`)
**Soft launch:** Mon 14 Dec 2026 · **Public launch:** Thu 31 Dec 2026
**Replaces:** the "W2–W4" website steps of `GO-LIVE-PLAN_v1.1.md` (that plan's launch dates and daily routine still apply).

> ⚠️ **Domain spelling:** older AGS files say `agservices.in` (one "s"). This plan uses **`agsservices.in`** as you confirmed on 2 Dec. When you do Phase 1 step 1, check the spelling in hPanel → Domains. If you own the other one, use that name everywhere below.

---

## 0. What I found in your AGS apps (2 Dec 2026)

| App (GitHub folder) | Version | Who uses it | What it does | Use at launch? |
|---|---|---|---|---|
| **AGS Core** WordPress plugin (`02_Website-WordPress/ags-core`) | 1.0.0 | Customers, partners, admin | Request form, Track request, My requests, Partner sign-up + dashboard, directory, admin board, commission, email/Telegram alerts, REST API (`/ags/v1/leads`, `/listings`) | **Yes – the public website** |
| **AGS Services Master – Sheet edition** (`12_Services-Master-Sheet`) | 4.0.0 | Staff, managers, admin | Main CRM (your 24 Nov decision): 26 departments, ~230 online/CSC services, bookings, Customer 360, finance & P/L, receipts, wallets, cash closing, dashboard, staff logins with 4 roles, API for the TTD extension | **Yes – the staff/admin app** |
| **AGS TTD Assistant** (`13_TTD-Assistant-Extension`) | 2.0.0 | Counter staff | Chrome extension, talks to the Sheet CRM | Yes (staff PCs only) |
| **WhatsApp single page** (`03_WhatsApp-Site`) | 1.0.0 | Customers from QR/ads | One page, every button opens WhatsApp | Yes – at `agsservices.in/wa/` |
| **Pro CRM** Next.js + Supabase (`04_…/crm`) | 0.6.1 | Staff (future) | Same as Sheet edition, faster, bigger | **No** – on hold since 24 Nov. Phase 2 at `crm.agsservices.in` |

### Two things that changed since the Go-Live Plan
1. **Service scope:** AGS Core 1.0 and the Go-Live Plan were written for **home services** (electrician, plumber…). Your Sheet v4 (24 Nov) says **AGS = online and CSC-type services only** (TTD, travel, Aadhaar/PAN/certificates, schemes, bills, banking, exams…). **This plan follows v4** (your latest decision). So W5 "recruit 25 plumbers/electricians" is dropped. "Partners" now means **local agents/shops that bring customers** and earn commission.
2. **Staff app:** staff and admin work in the **Sheet edition v4**, not in WordPress. The website sends every customer request straight into the Sheet CRM, and the website's Track page reads the status back from it. So the Sheet is the single source of truth.

### The 4 apps you asked for → where each lives

| User | Where they go | Built with |
|---|---|---|
| **Customer** | `agsservices.in` → Services, Request, Track, My Requests | WordPress + AGS Core |
| **Partner** | `agsservices.in/join` and `agsservices.in/partner` | WordPress + AGS Core (provider role renamed "Partner") |
| **Staff** | `staff.agsservices.in` → opens the Sheet CRM web app | Google Apps Script (Sheet v4) |
| **Admin** | `agsservices.in/wp-admin` (website, partners, pages) + `staff.agsservices.in` with Admin login (money, staff, reports) | Both |

---

## 1. The decision: WordPress, PHP or ecommerce?

hPanel → **Websites → Add website** offers several kinds of website. Choose like this:

| hPanel option | Use for AGS? | Why |
|---|---|---|
| **WordPress** | ✅ **Yes – main site `agsservices.in`** | AGS Core is a finished WordPress plugin; same tool you use for Adithya Info Hub |
| WooCommerce / Online store | ❌ No | AGS books services, it doesn't sell products. No cart needed. Online payment needs business KYC first (Phase 2) |
| Hostinger Website Builder / AI builder | ❌ No | Can't run AGS Core; you'd be locked into their builder |
| PHP/HTML (empty site) | ❌ Not for the main site | You'd have to rebuild AGS Core by hand. (The WhatsApp page just goes into a folder, no separate site needed) |
| Node.js Web App | ⏳ Later only | For the pro CRM at `crm.agsservices.in` (Business plan allows up to 5 Node.js apps) |

**Adyzio and AGS stay completely separate:** two WordPress installs, two databases, two admin logins. They share only the Hostinger account and a small footer line "An ABD Innovations venture".

---

## 2. Cost check (your zero-cost rule)

| Item | Cost |
|---|---|
| Hostinger Business plan | ₹0 extra – you already pay, and it allows many websites |
| WordPress, GeneratePress (free), AGS Core, AGS child theme, UpdraftPlus, Wordfence, WP Mail SMTP, LiteSpeed Cache, Rank Math (free) | ₹0 |
| SSL certificate | ₹0 (free, included) |
| Sheet CRM (Google Sheets + Apps Script), Telegram alerts | ₹0 |
| **Domain `agsservices.in` renewal** | 💰 **Paid every year** – check the renewal price in hPanel → Domains. |
| **Hostinger business email (info@agsservices.in)** | 💰 **Free only for the first year, then paid.** Check the price in hPanel → Emails before relying on it. Free option: keep using the AGS Gmail. |
| Hostinger paid add-ons it will offer (AI builder credits, "Pro" plugins, priority support, extra backups) | 💰 **Paid – say No to all of them.** |

> 💰 **Reminder 1:** domain renewal and Hostinger email after year one cost money.
> 💰 **Reminder 2:** decline every paid upsell screen during setup.
> 💰 **Reminder 3:** nothing in this plan needs you to buy anything else.

---

## 3. Timeline (from today)

| Dates | Phase | Who |
|---|---|---|
| 3–4 Dec | **Phase 1** – hPanel: add website, WordPress, SSL, security, backups | You (≈2 hrs) |
| 3–7 Dec | **Phase 2+4** – Claude Code builds design kit, child theme, AGS Core 1.1, Sheet 4.1 | Claude Code (you paste prompts) |
| 5–6 Dec (weekend) | **Phase 3** – paste page content, menus | You (≈3 hrs) |
| 8–9 Dec | Install new theme + plugin, connect website ↔ Sheet CRM | You (≈2 hrs) |
| 10–13 Dec | **Phase 5** – full test on phone, partners onboarded | You + 1 staff |
| **14 Dec** | Soft launch (20–30 known people) | |
| 15–27 Dec | Fixes, Google Business Profile, posters | |
| **31 Dec** | Public launch | |

---

## PHASE 1 – Hostinger hPanel setup, pin to pin

Do these in order. If any screen looks different, take a screenshot and send it to Claude with the step number. Don't guess.

### 1.1 Check the domain
1. Log in to `hpanel.hostinger.com`.
2. Top menu → **Domains**. Find `agsservices.in`.
   - Status **Active** → go on.
   - Not listed → the domain is with another registrar. Note the two Hostinger nameservers shown in hPanel → Websites → (later step) → DNS / Nameservers (usually `ns1.dns-parking.com` and `ns2.dns-parking.com`). Then log in to the other registrar and replace its nameservers with these two. Wait up to 24 hours.
3. Click the domain → turn **ON**: Domain lock, Privacy protection (WHOIS), Auto-renew (auto-renew charges your card – 💰 turn it on only if you want automatic payment; otherwise set a calendar reminder 30 days before expiry).

### 1.2 Add the website
1. hPanel → **Websites** → **Add website** (top right).
2. Choose **WordPress** (not Online store, not Website Builder, not Empty PHP/HTML).
3. If it asks which plan → pick your **Business** plan (the same one that has adyzio.com).
4. Domain → **Use an existing domain** → type `agsservices.in` → Continue.
5. WordPress details:
   - Admin email: the AGS Gmail (e.g. `ags.srikakulam@gmail.com`) – not your personal or office mail.
   - Admin username: `ags_owner_26` (never `admin`).
   - Password: 16+ characters → save it in **Google Password Manager only**.
   - Language: **English** (Telugu text goes on the pages).
6. If it offers **AI site / theme / extra plugins / "WordPress AI Assistant"** → choose **Skip**. If it offers a theme, pick **none / skip** (we install GeneratePress ourselves).
7. Wait until it says **"Your website is ready"** (5–10 minutes).

### 1.3 SSL (the lock icon)
1. hPanel → Websites → `agsservices.in` → **Dashboard** → left menu **Security → SSL**.
2. If not installed → **Install SSL** (free) → wait up to 30 minutes.
3. Turn on **Force HTTPS**.
4. Open `https://agsservices.in` on your phone → the lock must show.

### 1.4 Speed and server settings
1. Same website dashboard → **Advanced → PHP Configuration** → PHP version **8.2 or 8.3** → Save.
2. **Performance → Cache Manager** → keep **ON** (LiteSpeed). Later we install the free *LiteSpeed Cache* plugin.
3. **Performance → CDN**: leave as it is (if it's free and already ON, keep it; don't pay for it).

### 1.5 Subdomains for the staff app (and later the pro CRM)
1. Website dashboard → **Domains → Subdomains** → create **`staff`** → folder will be `public_html/staff` (Hostinger may name it differently; that's fine).
2. Don't create `crm` yet – that comes in Phase 2 (after launch).

### 1.6 WordPress first settings
Open `https://agsservices.in/wp-admin` and log in.
1. **Settings → General:** Site Title `AGS – Adithya Group of Services` · Tagline `Online services made easy – Srikakulam` · Timezone **Kolkata** · Date format `d/m/Y` → Save.
2. **Settings → Permalinks:** **Post name** → Save.
3. **Settings → Reading:** tick **Discourage search engines** (untick only on 31 Dec morning).
4. **Settings → Discussion:** untick "Allow people to submit comments".
5. **Plugins:** delete every plugin Hostinger added that is not in the list below (e.g. Hostinger AI, Hostinger Easy Onboarding can stay if harmless, but delete page builders, "LiteSpeed" duplicates, sample plugins).
6. **Appearance → Themes → Add New → GeneratePress → Install → Activate.** Delete the other default themes except one Twenty-something theme (keep one as backup).

### 1.7 Install only these plugins (Plugins → Add New)
| Plugin | Setting |
|---|---|
| **LiteSpeed Cache** | Activate → keep defaults |
| **UpdraftPlus** | Settings: Files weekly, Database **daily**, keep 14 → Remote storage **Google Drive** (AGS Gmail) → Save → **Backup Now** once |
| **Wordfence Security** | Activate → Login Security → turn on **2FA** for your admin user |
| **WP Mail SMTP** | Mailer: Gmail/Other SMTP with the AGS Gmail (an app password) → send a test email |
| **Rank Math SEO** | Run the setup wizard in "Easy" mode; Local business → "AGS – Adithya Group of Services" |

No page builders (Elementor etc.). Fewer plugins = faster, safer site.

### 1.8 Security quick wins
hPanel → website → **Files → File Manager** → `public_html/wp-config.php` → Edit → just **above** `/* That's all, stop editing! */` paste:
```php
define( 'DISALLOW_FILE_EDIT', true );
define( 'WP_AUTO_UPDATE_CORE', 'minor' );
```
Save. (In Phase 4 you'll paste the Sheet CRM key here too – never in GitHub.)

### 1.9 Install AGS Core 1.0.0 now (to test the basics)
1. Download `02_Website-WordPress/releases/ags-core-1.0.0.zip` from GitHub (Code → Download, or Drive copy).
2. wp-admin → Plugins → Add New → **Upload Plugin** → choose the zip → Install → Activate. An **AGS** menu appears.
3. AGS → Settings: team email = AGS Gmail; WhatsApp number (with 91); Telegram bot token + chat ID if ready.
4. Settings → Permalinks → **Save** once more.

✅ **Phase 1 done when:** `https://agsservices.in` opens with the lock, you can log in with 2FA, a backup is in Drive, and the AGS menu shows.

---

## PHASE 2 – AGS Design Kit (one style for website + all apps)

Today your apps look different: the WhatsApp page is **orange + navy**, the Sheet CRM and pro CRM are **blue + navy**. The kit makes them one family. Claude Code puts it in `10_Assets-Brand/ags-design-kit/` and every app loads the same values.

### 2.1 Colours
| Name | Hex | Use |
|---|---|---|
| **AGS Navy** | `#0E1B34` | Header, footer, staff app sidebar, departure board |
| Navy 2 | `#15274A` | Hover/active on navy |
| **AGS Saffron** (primary) | `#C2410C` | Main buttons ("Request now"), links on white – passes accessibility contrast |
| Saffron bright | `#F97316` | Highlights on navy (board letters, badges, icons) – never small text on white |
| Saffron soft | `#FFF1E6` | Light backgrounds, selected cards |
| Ink | `#0F172A` | Body text |
| Muted | `#64748B` | Secondary text |
| Line | `#E3E8EF` | Borders |
| Background | `#F4F6FA` | Page background |
| Success / Warning / Error | `#15803D` / `#B45309` / `#C62828` | Status chips (Completed / Pending / Cancelled) |
| WhatsApp | `#25D366` | Only the WhatsApp button |

Dark mode: same names, values from the pro CRM's dark set (already in `crm/web/src/app/globals.css`), with Saffron bright `#FF8A3D` as primary.

### 2.2 Type
- **Inter** (English) + **Noto Sans Telugu** (Telugu) – both free (SIL Open Font License). **Self-host** the font files (no Google Fonts calls) – faster and more private.
- Sizes (mobile → desktop): H1 28→40 px, H2 22→28, body 16, small 13. Telugu line-height 1.7 (Telugu needs more room).

### 2.3 Shape and parts
- Corner radius 10 px; cards white with 1 px Line border and a very soft shadow.
- Buttons: height 48 px (easy on phones), radius 10, primary Saffron, secondary white with navy border.
- Inputs: 48 px tall, label above in English + Telugu.
- Status chips: rounded pill, soft colour background + strong colour text.
- Icons: the same emoji set the Sheet CRM already uses per department (🛕 🚆 🆔 💳 …) so staff and customers see the same symbols.

### 2.4 Logo and name line
- Mark: navy rounded square with **AGS** in white and a small saffron bar underneath (the "departure board" bar).
- Name line: **AGS – Adithya Group of Services** · **ఆదిత్య గ్రూప్ ఆఫ్ సర్వీసెస్**
- Footer: "An ABD Innovations venture". Never any government emblem, CSC logo, Aadhaar logo or "Govt" wording in the logo.

### 2.5 The signature element – the departure board
Top of the home page: a navy strip like a railway departure board where service names flip one by one in saffron letters: `TTD DARSHAN → TRAIN TICKET → AADHAAR UPDATE → PAN CARD → …` with a Telugu line under each. It respects "reduce motion" (stays still for those users). The **same strip** appears at the top of the staff app login and the WhatsApp page, so all AGS screens are recognisable at once.

### 2.6 Where the kit is used
| Screen | How it gets the kit |
|---|---|
| Website (WordPress) | New **AGS child theme** for GeneratePress (`ags-theme`) |
| Customer + partner screens | AGS Core 1.1 CSS uses the kit's variables |
| Staff/Admin app | Sheet CRM `Styles.html` uses the kit's variables; title "AGS Staff" |
| WhatsApp page | Restyled 1.1.0 |
| Pro CRM (later) | `globals.css` switched to the kit |

---

## PHASE 3 – Website pages and content (English + Telugu)

### 3.1 Site map
| Page | Slug | Content |
|---|---|---|
| Home | `/` | Board strip, hero, service departments grid, how it works, trust points, WhatsApp/Call |
| Services | `/services` | All 26 departments, grouped (shortcode) |
| Request a Service | `/request` | `[ags_request_form]` |
| Track Your Request | `/track` | `[ags_track_request]` |
| My Requests | `/my-requests` | `[ags_customer_dashboard]` |
| Become a Partner | `/join` | Partner info + `[ags_provider_signup]` |
| Partner Dashboard | `/partner` | `[ags_provider_dashboard]` |
| How it works | `/how-it-works` | 4 steps + fees explained |
| About | `/about` | Who we are |
| Contact | `/contact` | WhatsApp, phone, email, hours, area |
| Privacy · Terms · Refund · Disclaimer | `/privacy` `/terms` `/refund` `/disclaimer` | Policies |
| WhatsApp page | `/wa/` | Static file (QR codes, ads) |

**Menus** – Top: Home · Services · Request · Track · Become a Partner · Contact. Footer: About · How it works · Privacy · Terms · Refund · Disclaimer · Staff login (`staff.agsservices.in`).

### 3.2 Service departments (same as the Sheet CRM)
| Group | Departments |
|---|---|
| **Pilgrimage & Travel** | 🛕 TTD · 🪔 Temples · 🚆 Train · 🚌 Bus · ✈️ Flight · 🏨 Hotels & Stays |
| **ID & Documents** | 🆔 Aadhaar · 💳 PAN · 🗳️ Voter ID · 🛂 Passport · 📜 Certificates |
| **Welfare & Schemes** | 🍚 Ration & Pension · 🌾 Govt Schemes · 🌱 Farmers · 🩺 Health |
| **Work & Study** | 🎓 Exams & Jobs · 📚 Education · 👷 PF & Employment |
| **Business, Money & Vehicle** | 🧾 Tax & Business · 🛡️ Insurance · 🏦 Banking · 💡 Bill Payments · 🚗 Transport (RTO) · 🏡 Land & Property |
| **Counter** | 🖨️ Print/Scan/Xerox · 📌 Other |

> Voter ID: because of your election-administration job, show only "help filling the online form on the official portal". Never suggest AGS can influence any electoral-roll outcome. Consider leaving Voter ID off the public site entirely to avoid any conflict-of-interest question.

### 3.3 Home page text
**Hero**
> **Online services, made easy – in Srikakulam**
> TTD darshan, train & bus tickets, Aadhaar, PAN, certificates, scheme applications and bill payments – done for you by trained staff. Book in 1 minute, track with your reference number.
> **ఆన్‌లైన్ సేవలు ఇక సులభం – శ్రీకాకుళంలో**
> టీటీడీ దర్శనం, రైలు & బస్సు టికెట్లు, ఆధార్, పాన్, సర్టిఫికెట్లు, పథకాల దరఖాస్తులు, బిల్లు చెల్లింపులు – మా సిబ్బంది మీ కోసం చేస్తారు. 1 నిమిషంలో బుక్ చేయండి, రిఫరెన్స్ నంబర్‌తో ట్రాక్ చేయండి.
> Buttons: **Request a service / సేవ కోరండి** · **WhatsApp us**

**How it works (4 steps)**
1. **Choose a service** – సేవను ఎంచుకోండి
2. **Share details** – name, phone, what you need – వివరాలు ఇవ్వండి
3. **We confirm the fee before we start** – పని మొదలుపెట్టే ముందు ఫీజు చెబుతాం
4. **Get it done & track it** – reference number on SMS/WhatsApp – పని పూర్తి, ట్రాక్ చేయండి

**Why AGS (trust points)**
- Clear fees: government fee and AGS service charge shown separately – ప్రభుత్వ ఫీజు, మా సేవా ఛార్జీ వేర్వేరుగా
- Receipt for every payment – ప్రతి చెల్లింపుకు రసీదు
- Your documents are used only for your application – మీ పత్రాలు మీ పనికి మాత్రమే
- Local team, Telugu support – స్థానిక బృందం, తెలుగులో సహాయం

### 3.4 Disclaimer (top of Request, Join, Services + footer on every page)
> **AGS (Adithya Group of Services) is an independent private service centre. It is not a government office or government service.** Official fees, if any, are paid only on the official government portal and are shown separately from AGS service charges. Approval of any application is decided only by the government department concerned.
>
> **AGS (ఆదిత్య గ్రూప్ ఆఫ్ సర్వీసెస్) ఒక స్వతంత్ర ప్రైవేట్ సేవా కేంద్రం. ఇది ప్రభుత్వ కార్యాలయం లేదా ప్రభుత్వ సేవ కాదు.** ప్రభుత్వ ఫీజులు ఏమైనా ఉంటే అవి అధికారిక ప్రభుత్వ పోర్టల్‌లో మాత్రమే చెల్లించబడతాయి; AGS సేవా ఛార్జీలు వేరుగా చూపబడతాయి. దరఖాస్తు ఆమోదం సంబంధిత ప్రభుత్వ శాఖ మాత్రమే నిర్ణయిస్తుంది.

> Use the words "CSC" or "Common Service Centre" **only if** AGS is a registered CSC VLE. Otherwise say "online service centre".

### 3.5 Become a Partner page
> **Earn with AGS – become a partner**
> Shops, internet centres and local agents in Srikakulam district can send customers to AGS. We do the work; you earn a fixed commission on every completed service.
> **AGS భాగస్వామిగా చేరండి – సంపాదించండి.** మీరు కస్టమర్‌ను పంపండి, పని మేము చేస్తాం, ప్రతి పూర్తయిన సేవకు మీకు కమిషన్.
> How: sign up below → we call and verify you → you get a partner dashboard → share your partner link → see requests and commission.

### 3.6 Contact page
WhatsApp (AGS business number) · Phone · Email (AGS Gmail or info@agsservices.in) · Hours: Mon–Sat 9 AM–8 PM · Area: Srikakulam district · **No home address.**

### 3.7 Policy pages – must cover
- **Privacy (DPDP Act 2023):** what we collect (name, phone, address, documents needed for the service), why (only to do the requested service), where (secure Google account / website database), how long (documents deleted within 30 days after completion; booking record kept for accounts), customer rights (see, correct, delete – contact us), no selling of data, grievance contact.
- **Terms:** AGS is a private facilitator; customer gives true information; government decides approval; fees confirmed before work; partner responsibilities.
- **Refund:** service charge refunded if AGS cannot start the work; no refund once submitted to the portal; government fees follow the portal's own rules; refund time 7 working days.
- **Disclaimer:** text from 3.4, plus "no guarantee of approval / ticket availability".
Ask Claude ("write AGS policy pages from plan section 3.7") for full text when you reach this step, and add the owner name + Udyam number when available.

### 3.8 How to paste
wp-admin → Pages → Add New → title → add a **Paragraph** block → paste text (or a **Shortcode** block for the `[ags_…]` lines) → Publish. Settings → Reading → Homepage = **Home**. Appearance → Menus → build the two menus from 3.1.

---

## PHASE 4 – Integration (website ↔ staff app ↔ partners)

### 4.1 How the pieces talk
```
Customer phone ──► agsservices.in (WordPress + AGS Core 1.1)
                        │  1. new request (server-to-server, secret key)
                        ▼
                Sheet CRM v4.1 (Apps Script web app)  ◄── Staff & Admin at staff.agsservices.in
                        │  2. status by reference + phone
                        ▼
                agsservices.in/track shows status       ◄── TTD Assistant extension (already linked)
Partner ──► agsservices.in/partner (sees own referred requests + commission)
Alerts ──► Telegram bot + email (AGS Core, already built)
```
- **One source of truth:** every booking lives in the Sheet CRM. WordPress keeps only a copy of the reference number for tracking.
- **The secret key** is created in the Sheet CRM (Admin → Settings → New API key – it already exists for the TTD extension) and pasted into `wp-config.php`:
  ```php
  define( 'AGS_CRM_URL', 'https://script.google.com/macros/s/XXXX/exec' );
  define( 'AGS_CRM_KEY', 'paste-key-here' );
  ```
  Never in GitHub, never in a page.
- **If the Sheet CRM is down**, AGS Core 1.1 saves the request in WordPress and retries every 15 minutes, so no customer request is lost.

### 4.2 Staff login address
Folder `public_html/staff` (from step 1.5) → File Manager → New file `.htaccess` → paste (replace the URL with your Sheet CRM web-app URL):
```apache
Redirect 302 / https://script.google.com/macros/s/XXXX/exec
```
Now `staff.agsservices.in` opens the staff app. (When the pro CRM goes live later, this becomes `crm.agsservices.in` on a Hostinger Node.js app.)

### 4.3 WhatsApp page
Upload the restyled `03_WhatsApp-Site/index.html` to `public_html/wa/index.html` (File Manager → New folder `wa` → Upload). Use `https://agsservices.in/wa/` on QR codes.

### 4.4 Code work – done in Claude Code (copy-paste prompts)
Open **Claude Code** on the repo `MrAdithya26/AGS` and paste **one prompt per session**, in this order. Each one updates `VERSIONS.md`, `CHANGELOG.md`, moves old versions to `99_Archive/`, makes a release zip and pushes to GitHub.

**Prompt A – Design kit + child theme**
```
Repo MrAdithya26/AGS. Read 01_Plans-Docs/AGS-WEBSITE-HOSTINGER-PLAN_v1.0.md sections 2 and 3.
Goal: build the AGS Design Kit and a GeneratePress child theme.
1. 10_Assets-Brand/ags-design-kit/: ags-tokens.css (CSS variables from section 2.1, light+dark), self-hosted Inter + Noto Sans Telugu woff2 (OFL licence files included), logo SVG (section 2.4), favicon, README.
2. 02_Website-WordPress/ags-theme/ : child theme of GeneratePress v1.0.0 – loads the tokens, header with logo + bilingual name, departure-board strip shortcode [ags_board] (respects prefers-reduced-motion), footer with disclaimer (section 3.4) + "An ABD Innovations venture", floating WhatsApp button (number from Customizer setting), mobile-first, no page builder, no external font/CDN calls.
3. Page templates/patterns for Home and Services using the 26 departments in section 3.2.
4. Release zip in 02_Website-WordPress/releases/ags-theme-1.0.0.zip. Lighthouse mobile target 85+.
Rules: no secrets in repo, simple English comments, update VERSIONS.md + CHANGELOG.md, commit and push.
```

**Prompt B – AGS Core 1.1.0**
```
Repo MrAdithya26/AGS, plugin 02_Website-WordPress/ags-core (1.0.0). Read plan sections 0, 3, 4.
Make AGS Core 1.1.0:
1. Service catalogue = the 26 departments in 12_Services-Master-Sheet/apps-script/Code.gs DEPARTMENTS (same names, icons, groups as plan 3.2). Remove home-service defaults.
2. Rename "Provider" to "Partner" in all customer-facing text (keep DB keys backward compatible). Partners refer customers; dashboard shows their referred requests + commission. Add partner referral link ?ref=CODE.
3. Bilingual labels (English + Telugu) on every form/screen; disclaimer block above forms.
4. Use the design kit variables (10_Assets-Brand/ags-design-kit/ags-tokens.css); 48px inputs/buttons.
5. CRM bridge: on new request, POST server-side to AGS_CRM_URL with AGS_CRM_KEY (constants from wp-config.php) action "webRequest"; store returned reference. Track page asks the CRM action "track" (reference + phone). Queue + WP-Cron retry every 15 min if the CRM fails. Never expose the key to the browser.
6. Keep rate limiting, nonces, escaping; phone/address visible only to authorised roles.
Release ags-core-1.1.0.zip, tests where possible, update VERSIONS.md + CHANGELOG.md, commit and push.
```

**Prompt C – Sheet CRM 4.1.0**
```
Repo MrAdithya26/AGS, 12_Services-Master-Sheet (v4.0.0). Read HANDOFF-FOR-CLAUDE.md and plan section 4.
Make 4.1.0:
1. extApi_: add action "webRequest" (create booking from website: name, phone, department, service, details, partnerRef, source="website") returning the booking reference; add action "track" (reference + phone must match → status, last update, no other personal data). Same API key check as the TTD actions; rate-limit per key.
2. Show source "Website" and partner code on bookings; partner commission report.
3. Restyle Styles.html with the AGS design kit tokens (navy + saffron), title "AGS Staff", departure-board strip on the login screen.
4. Keep all existing tests passing (TZ=Asia/Kolkata node tools/test-server.js), add tests for the two actions, rebuild demo, make release zip, update docs/CHANGELOG/VERSIONS, commit and push.
```

**Prompt D – WhatsApp page 1.1.0**
```
Repo MrAdithya26/AGS, 03_WhatsApp-Site/index.html (1.0.0). Restyle with the AGS design kit, departure-board strip, the 26 departments as WhatsApp buttons with pre-filled Telugu+English messages, links to https://agsservices.in/request and /track, disclaimer. Keep the phone number as a clearly marked placeholder at the top of the file. Single file, no external calls. Version 1.1.0, CHANGELOG, VERSIONS, commit, push.
```

**Prompt E – later (Phase 2, Jan 2027): pro CRM**
```
Repo MrAdithya26/AGS, 04_Platform-Nextjs-Supabase/crm (0.6.1, on hold). Switch globals.css to the AGS design kit, then prepare Hostinger Node.js deployment at crm.agsservices.in per crm/SETUP-GUIDE.md section 2B (Business plan: max 5 Node.js apps, 120 s request limit, no WebSockets). Plan data import from the Sheet edition.
```

### 4.5 Install the new versions (after Claude Code finishes)
1. wp-admin → Appearance → Themes → Add New → Upload → `ags-theme-1.0.0.zip` → Activate.
2. Plugins → Add New → Upload → `ags-core-1.1.0.zip` → **Replace current with uploaded** → Activate.
3. Paste the `AGS_CRM_URL` / `AGS_CRM_KEY` lines into `wp-config.php` (step 1.8 place).
4. Sheet CRM: paste the new Apps Script files from the 4.1.0 release → **Deploy → Manage deployments → Edit → New version → Deploy** (the URL stays the same).
5. Submit one test request → it must appear in the Sheet CRM within a minute → change its status there → `/track` shows the new status.

---

## PHASE 5 – Testing and launch

### 5.1 Test on a phone (write results in "AGS Test Log" sheet)
☐ Home loads fast, board strip moves (and stays still with reduce-motion on)
☐ Every department card opens Request with that department pre-selected (`/request/?dept=TTD`)
☐ Request without login → reference number shown → booking appears in Sheet CRM
☐ Track with reference + phone → correct status; wrong phone → "not found"
☐ Partner sign-up → admin verifies → partner link `?ref=` → booking shows partner code → commission report
☐ Telegram + email alerts arrive
☐ Spam: 6 quick submits → 6th blocked
☐ `staff.agsservices.in` opens the staff app; Viewer role can't edit
☐ Disclaimer visible on Request, Join, Services and footer
☐ `pagespeed.web.dev` mobile score 70+ (target 85)
☐ Backup exists in Drive; restore test on a staging copy (hPanel → WordPress → Staging, if available free on your plan)
☐ Adyzio.com still works and is untouched

### 5.2 Launch days
- **14 Dec – soft launch:** share with 20–30 known people; reply within 30 minutes; collect feedback.
- **15–27 Dec:** fix top problems (via Claude Code → new zip → upload); Google Business Profile (service-area business, no home address); WhatsApp Business catalogue with the 26 departments; A5 QR posters to `agsservices.in/wa/`.
- **31 Dec morning:** UpdraftPlus Backup Now → untick "Discourage search engines" → Rank Math sitemap → submit in Google Search Console → post the launch message → test one request.

### 5.3 Daily routine after launch (15–30 min)
Morning: Sheet CRM → assign new website bookings · Day: WhatsApp within 30 min · Evening: close cash, check completed jobs · Monday: partner commission · Sunday: update plugins after the automatic backup, check Wordfence.

---

## 6. Safety rules (always)
- Passwords, API keys, bot tokens → Google Password Manager only. Never in GitHub, chat, or pages.
- Customer documents → delete within 30 days of completion; never in GitHub.
- No government logos, no "official"/"sachivalayam"/"CSC" wording unless authorised.
- Your service-rules check (Go-Live Plan W1 step 1) still applies before public launch.

## 7. Where this plan is kept
Computer `D:\ABD Innovations\Adithya Group of Services\01_Plans-Docs\` · GitHub `MrAdithya26/AGS/01_Plans-Docs/` · Drive `AGS Project (synced)/01_Plans-Docs/` · Claude project "1. ABD - AGS".

| Version | Date | Change |
|---|---|---|
| 1.0 | 2 Dec 2026 | First complete Hostinger + design + integration plan; scope follows Sheet v4 (online/CSC services); staff app = Sheet CRM |
