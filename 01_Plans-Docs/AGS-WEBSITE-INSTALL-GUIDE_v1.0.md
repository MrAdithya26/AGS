# AGS Website – Install Guide (ready-to-deploy packages)

**Version 1.0 · 2 Dec 2026** · Site: `agsservices.in` on Hostinger Business · Time needed: about 1.5 hours

You upload **3 files**. They are in GitHub `MrAdithya26/AGS` → `02_Website-WordPress/releases/`:

| File | What it is |
|---|---|
| `ags-core-1.0.0.zip` | Requests, tracking, partners, admin board, alerts (already built) |
| `ags-site-kit-1.0.0.zip` | **New:** one-click setup, all pages and legal policies, Google login + email login, SEO, security |
| `ags-theme-1.0.0.zip` | **New:** the AGS design (navy + saffron, departure board, Telugu fonts) |

All tested on WordPress 6.8 on 2 Dec 2026: 19 pages open, Google login redirect + forgery block work, schema valid, no PHP errors.

---

## Step 1 – Hostinger (do once)
Follow **Phase 1, steps 1.1 to 1.8** of `AGS-WEBSITE-HOSTINGER-PLAN_v1.0.md`. That covers the domain, Add website → **WordPress**, SSL + Force HTTPS, PHP 8.2+, the `staff` subdomain, and the plugins LiteSpeed Cache, UpdraftPlus, Wordfence (2FA), WP Mail SMTP and Rank Math.

## Step 2 – Theme
1. wp-admin → Appearance → Themes → Add New → search **GeneratePress** → **Install** (don't activate).
2. Add New → **Upload Theme** → `ags-theme-1.0.0.zip` → Install → **Activate**.

## Step 3 – Plugins
1. Plugins → Add New → **Upload Plugin** → `ags-core-1.0.0.zip` → Install → Activate.
2. Same again with `ags-site-kit-1.0.0.zip` → Activate.

## Step 4 – Your business details
Settings → **AGS Site Kit** → fill in owner name, phone, WhatsApp (digits only, e.g. `919876543210`), email, grievance officer name/email/phone, and Udyam (when you have it) → Save.
> These go into the footer, Contact page, all policy pages and Google. Fill them once.

## Step 5 – Build the whole site (one button)
Tools → **AGS Site Setup** → keep all boxes ticked → **Run AGS Site Setup**.
It creates: Home, Services, Request, Track, My Requests, My Account (login), Become a Partner, Partner Dashboard, How it works, About, Contact, Privacy, Terms, Refund, Disclaimer, Copyright, Cookies, Partner Terms and Grievance. It also adds the 25 service departments, both menus, sets the home page and the time zone, and turns on customer sign-up.

## Step 6 – Google login (free, 15 minutes)
Tools → AGS Site Setup → section **3. Google sign-in** shows every step and the exact redirect address to copy. In short:
1. `console.cloud.google.com` (AGS Gmail) → new project **AGS Website** → OAuth consent screen (External, scopes only openid/email/profile, privacy + terms links) → publish.
2. Credentials → OAuth client ID → Web application → redirect URI `https://agsservices.in/?ags_google=callback`.
3. hPanel → File Manager → `public_html/wp-config.php` → above `/* That's all, stop editing! */` paste:
```php
define( 'AGS_GOOGLE_CLIENT_ID', 'PASTE-CLIENT-ID.apps.googleusercontent.com' );
define( 'AGS_GOOGLE_CLIENT_SECRET', 'PASTE-CLIENT-SECRET' );
```
4. Save the secret in Google Password Manager. **Never** put it in GitHub, chat or a page.
5. Test in a private window: `agsservices.in/my-account` → **Continue with Google**.

> Admin/staff accounts can't use Google login on purpose. They keep password + Wordfence 2-step login.
> Customers can also **create an account with email**, which is built into WordPress, via the link on My Account.

## Step 7 – Staff app and WhatsApp page
- `public_html/staff/.htaccess` → `Redirect 302 / https://script.google.com/macros/s/XXXX/exec` (your Sheet CRM URL).
- `public_html/wa/index.html` ← `03_WhatsApp-Site/index.html` (replace its placeholder number first).

## Step 8 – Check on your phone
☐ Home, Services, Request (tap TTD → form shows TTD), Track, My Account, all policy pages open
☐ Send a test request → email/Telegram alert arrives → it shows in wp-admin → AGS
☐ Google login works · email sign-up works · customer cannot open wp-admin
☐ Disclaimer above the Request and Partner forms and in the footer
☐ `pagespeed.web.dev` mobile score 70+
☐ adyzio.com still fine

## Step 9 – Go live
- **14 Dec:** soft launch to 20–30 known people.
- **31 Dec morning:** UpdraftPlus → Backup Now → Settings → Reading → **untick** "Discourage search engines" → Rank Math → submit the sitemap in Google Search Console → announce.

---

### Still to do (Claude Code, after launch is fine)
- **AGS Core 1.1 + Sheet CRM 4.1:** website requests go straight into the Sheet CRM, and Track reads status from it (plan Prompts B + C). Until then, staff see website requests in wp-admin → AGS plus Telegram/email alerts, and enter them in the Sheet.
- Online payment gateway: needs business registration and KYC (Phase 2).
- Get the policy pages checked by a lawyer as the business grows.

### Notes
- **Voter ID is left off the public site on purpose**, because of your election-administration role. Staff can still handle it in the Sheet CRM if your service rules allow it.
- Use the word "CSC" only if AGS is a registered CSC VLE.
- 💰 Everything here is free except the yearly domain renewal and Hostinger email after year one.
