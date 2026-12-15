# Architecture

AGS Business OS is one Next.js app (a "modular monolith") on top of one Supabase project.

```
Browser (staff, customers; later partners)
   │  HTTPS
Next.js 15 app (App Router, Node.js) – app.agsservices.in
   │  pages (Server Components) + Server Actions
   │  Supabase client with the user's login (anon key + cookie) – never the service-role key
Supabase (Postgres 15+, Auth, Storage, pg_cron)
   └─ schema crm: tables, views, triggers, RLS policies (the real security)
```

## Folders (`web/src`)

| Folder | What |
| --- | --- |
| `app/(crm)/` | Staff screens. `layout.tsx` checks login, role and page access, and draws the shell. |
| `app/login/`, `app/auth/` | Staff sign in / sign out; `auth/callback` finishes Google sign-in. |
| `app/portal/` | **My AGS**, the customer portal: `login` (Google or email code), requests, request page, new request, documents, family, profile. Telugu first. |
| `app/t/` | Public tracking page (`/t/AGS-TTD-151226-0001`), no login. |
| `app/api/health/` | Health check for hosting. |
| `app/receipt/[id]` | Printable receipt. |
| `components/ui/` | Design-system components (Button, Field, Card, Badge, Dialog, …). |
| `components/layout/` | Sidebar, mobile drawer, global search. |
| `components/portal/` | Portal tabs, step progress, document upload. |
| `lib/supabase/` | Server and browser Supabase clients. |
| `lib/permissions.ts` | Roles → capabilities → menu and page guard. |
| `lib/i18n/` | Telugu / English labels. |
| `lib/format.ts` | Money (paise → ₹), India-time dates, ID checks. |

## Rules

- Business rules that protect money or data live in the **database** (triggers + RLS), so they hold for the app, the TTD extension and any future client.
- The app may hide things by role, but never relies on hiding for security.
- Money is stored in **paise** (integers). Times are stored in UTC and shown in **Asia/Kolkata**.
- No paid service is called unless an owner switch turns it on.
