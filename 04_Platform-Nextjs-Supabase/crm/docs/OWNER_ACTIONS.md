# Owner actions – things only you can do

Claude cannot do these: they need your accounts, money, or a business/legal decision. Do them in this order. Each step is copy-paste ready.

## 1. ✅ Wake up the Supabase project (free) – done 15 Dec 2026

The project `ags-staging` (Mumbai) is **paused**.
1. Open https://supabase.com/dashboard and sign in.
2. Click the project **ags-staging** → click **Restore project**. Wait about 5 minutes.

## 2. ✅ Stop strangers from signing up (security, free) – done 15 Dec 2026 (open again in step 9, after 0012)

Today anyone who finds the login page could create an account.
1. In Supabase: **Authentication → Sign In / Providers → Email**.
2. Turn **Allow new users to sign up** OFF. Click **Save**.
3. Add staff yourself: **Authentication → Users → Add user → Create new user** (tick *Auto confirm*).

## 3. ✅ Back up the database before any change – done 15 Dec 2026

1. In Supabase: **Database → Backups**. Free plan: note the date of the latest daily backup.
2. Also download a copy: **Table Editor → crm schema →** each table **→ Export → CSV**. Keep the files in `D:\ABD Innovations\Adithya Group of Services\09_Finance\backups\` (never on GitHub – it has customer data).

## 4. ✅ Approve migration 0011 – applied to ags-staging 15 Dec 2026

Migration `supabase/migrations/0011_platform_p1_security_numbering.sql` adds the money-safety rules and the new AGS numbers. It is tested on a copy, not on your real data. Reply **"Apply 0011 to ags-staging"** after steps 1–3, and Claude will apply it and check it.

Still open: departments **Voter ID** and **Government schemes** get the short code **OTH** in request numbers (e.g. `AGS-OTH-101226-0001`). If you want their own codes (e.g. `VTR`, `GSC`), say so.

## 5. Legal check: full Aadhaar numbers

The CRM stores ID numbers encrypted and shows only the last 4 digits. Ask your CA / lawyer whether AGS may store full Aadhaar numbers at all (Aadhaar Act s.29 and UIDAI rules). If not, Claude will change it to keep only the last 4 digits.

## 5b. Turn on leaked-password protection (free, 1 minute)

Supabase's security check says it is off. In Supabase: **Authentication → Sign In / Providers → Email** (or **Attack Protection**) → turn on **Prevent use of leaked passwords** → **Save**.

## 6. Decide on hosting

The pro CRM is on Netlify today; the plan says Hostinger (`app.agsservices.in`). Tell Claude **"Move to Hostinger"** when you are ready; Claude will prepare the steps. Netlify can be switched off after the move.

## 7. Copy to Google Drive

Upload the changed files to Drive: `03 AGS – agservices.in/AGS Project (synced)` (same folder names as on your computer). Claude has already copied them to `D:\ABD Innovations\Adithya Group of Services`.

---

# Phase P2 (customer portal) – do these in order

## 8. ✅ Approve migration 0012 – applied to ags-staging 16 Dec 2026

Migration `supabase/migrations/0012_customer_portal.sql` adds the customer portal, the public tracking page and customer documents. It also changes one rule: **people who sign in are customers, not staff**, unless you added their email on the Staff page. Your current staff are not affected.

Make sure ags-staging is running (not paused), take a fresh backup (step 3), then reply **"Apply 0012"**.

## 9. Open sign-ups again and tell Supabase the app's address (step 8 is done, so you can do this now)

1. Supabase → **Authentication → Sign In / Providers → Email**: turn **Allow new users to sign up** ON. Click **Save**. (Safe now: new people become customers.)
2. Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `https://app.agsservices.in` (use the address where the app really runs; for a first test on your computer: `http://localhost:3000`).
   - **Redirect URLs** → **Add URL**, one at a time:
     - `https://app.agsservices.in/auth/callback`
     - `http://localhost:3000/auth/callback`
3. Supabase → **Authentication → Emails → Magic Link**. Replace the message with this (it shows the 6-digit code):

   Subject: `AGS sign-in code / AGS సైన్ ఇన్ కోడ్`

   Body:
   ```html
   <p>Your AGS sign-in code is / మీ AGS సైన్ ఇన్ కోడ్:</p>
   <h2 style="letter-spacing:4px">{{ .Token }}</h2>
   <p>It works for 1 hour. If you did not ask for it, ignore this email.<br>ఇది 1 గంట పనిచేస్తుంది. మీరు అడగకపోతే ఈ ఇమెయిల్‌ను పట్టించుకోకండి.</p>
   <p>Adithya Group of Services – an independent private service, not a government service.</p>
   ```
   Click **Save**.

## 10. Sign-in methods for customers (free)

**A. Email code needs an email sender (free).** Supabase's own sender only mails your team and only a few per hour.
1. Make a free account at https://www.brevo.com (300 emails a day free). Add and confirm your sender email (for example `noreply@agsservices.in` or your Gmail).
2. Brevo → **SMTP & API → SMTP**: note the **server** (`smtp-relay.brevo.com`), **port** (`587`), **login**, and create an **SMTP key**.
3. Supabase → **Authentication → Emails → SMTP Settings** → turn on **Custom SMTP**, fill in: sender email, sender name `AGS`, host, port `587`, username = login, password = SMTP key. **Save**. (Type the key only into Supabase. Never put it in a chat, file or GitHub.)

**B. Google sign-in (free).**
1. Open https://console.cloud.google.com → create a project `AGS`.
2. **APIs & Services → OAuth consent screen**: app name `AGS – Adithya Group of Services`, your support email, audience **External**, then **Publish app**.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID** → type **Web application**.
   - **Authorized redirect URIs** → add: `https://qzkkvrrloyecpahembio.supabase.co/auth/v1/callback`
   - Click **Create**. Copy the **Client ID** and **Client secret**.
4. Supabase → **Authentication → Sign In / Providers → Google** → turn on, paste Client ID and Client secret → **Save**.

## 11. Staff from now on

Add new staff on the **Staff & roles** page (email + role) **before** they sign in. They can then sign in with Google, the email code, or a password you create for them in Supabase (**Authentication → Users → Add user**). Anyone not added there becomes a customer.

## 12. Test My AGS once (5 minutes)

1. On your phone open `/portal/login` of the app, sign in with a personal Gmail that is **not** a staff email.
2. Fill in your profile (use a mobile number you used at the counter to see old requests).
3. Ask for a test service, upload a photo, add a family member.
4. On the staff side, open that request: add a note with **Customer can see this** ticked, move it one step.
5. Back on the phone: the note and the new step show. Also try `/t/<request number>` with the last 4 digits of the mobile.
Tell Claude what looked wrong (a screenshot helps).
