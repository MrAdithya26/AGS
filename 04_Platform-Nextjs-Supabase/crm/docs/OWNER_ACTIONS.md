# Owner actions – things only you can do

Claude cannot do these: they need your accounts, money, or a business/legal decision. Do them in this order. Each step is copy-paste ready.

## 1. ✅ Wake up the Supabase project (free) – done 15 Dec 2026

The project `ags-staging` (Mumbai) is **paused**.
1. Open https://supabase.com/dashboard and sign in.
2. Click the project **ags-staging** → click **Restore project**. Wait about 5 minutes.

## 2. Stop strangers from signing up (security, free)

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
