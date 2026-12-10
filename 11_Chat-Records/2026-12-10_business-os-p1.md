# AGS Business OS – phase P1 (10 Dec 2026)

Chat: Claude Code desktop session in `C:\Projects\AGS` (same session as the repository audit).

## What was asked

The "AGS Business OS – Complete Master Build Directive": turn the pro CRM into the AGS Business OS (app.agsservices.in) in phases P1–P9, Telugu + English, INR, India time, financial year April–March, with strict safety rules (no secrets, no production database changes, no deployment, no paid services without owner approval).

## What was decided

- Build on the existing CRM; all work on branch `platform/p1` (Netlify deploys `main`).
- Database rules protect money; payments are insert-only; price lock after payment except owner/manager; government fee stays editable (TTD Assistant needs it) and is logged.
- Request numbers `AGS-<DEPT>-<DDMMYY>-<NNNN>`; receipts `AGS-RCP-<FY>-<NNNNN>`; FY written as `2627`.
- Tailwind CSS v4 + own shadcn-style components; reuse the website's self-hosted fonts.
- Full list: `04_Platform-Nextjs-Supabase/crm/docs/DECISION_LOG.md`.

## What was made (version 0.7.0)

- Commits on `platform/p1`: pnpm switch; DB tests + migration 0011 + lint + CI; India-time dates, paged requests list, Hostinger prep; design system, role-based shell, Telugu/English; docs.
- 44 automatic tests pass; typecheck 0 errors; lint 0 errors; production build passes. Login screen checked in the browser in English and Telugu.
- Docs in `04_Platform-Nextjs-Supabase/crm/docs/`.

## Still open

- Owner: restore Supabase, close sign-ups, back up, approve migration 0011, legal check on full Aadhaar numbers, Hostinger decision, Drive upload (`docs/OWNER_ACTIONS.md`).
- Phases P2–P9 (`docs/IMPLEMENTATION_STATUS.md`); known limits in `docs/KNOWN_ISSUES.md`.
