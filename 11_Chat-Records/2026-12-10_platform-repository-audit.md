# Chat record – 10 Dec 2026 – AGS Platform repository audit

**Asked:** act as principal architect; before upgrading the pro CRM into AGS Platform, do a full read-only audit of the repo (structure, Next.js app, versions, CRM features, Supabase, migrations, auth, RLS, dashboards, billing, UI, dependencies, deployment, docs, tests, bugs), check Hostinger Node.js fit, review the design against enterprise SaaS standards, and recommend what to do first. No code, package, database or deploy changes.

**Set up in this chat:** pnpm 12.28.0 and GitHub CLI 2.106.1 installed; `gh` signed in as MrAdithya26; repo cloned to `C:\Projects\AGS`. Docker is not installed.

**Done:**
- `01_Plans-Docs/AGS-PLATFORM-AUDIT_v1.0.md` written. Nothing else changed.
- Verdict: the CRM 0.6.1 is a good base (keep it). It is staff-only, and some security and money problems must be fixed first.
- Main findings: staff can change `jobs.paid` / prices and edit or backdate payments; every sign-up becomes a staff row (public sign-ups should be off); refunds not limited to the amount paid; bulk full-ID export needs a legal check; no tests; dates use server time (UTC) in places; jobs list cut at 300; menus English only; colours don't match the AGS navy + saffron kit.
- Hostinger Node.js: compatible after small changes (app folder setting, IST dates, batched import, remove Netlify config).

**Not checked:** app build and run (needs `npm install`), live Supabase (paused), Supabase Auth settings, Netlify site.

**Open (waiting for owner's approval):**
1. Owner: confirm the platform restarts now at `app.agsservices.in`.
2. Owner: restore Supabase `ags-staging`, turn off public sign-ups, download a backup.
3. Claude: local setup and build check (needs OK to install packages).
4. Claude: tests, lint and CI.
5. Claude: migration 0011 security fixes (version 0.6.2), applied only after approval.
- Copy the audit to Google Drive `AGS Project (synced)`.
