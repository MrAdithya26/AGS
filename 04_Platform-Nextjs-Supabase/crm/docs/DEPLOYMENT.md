# Deployment

**Nothing is deployed from branch `platform/p1`.** Public deployment needs the owner's approval.

## Today

- `main` builds on Netlify (root `netlify.toml`).
- Supabase project `ags-staging` (Mumbai) is running again (restored 15 Dec 2026) and has migrations 0001–0012 (0012 applied 16 Dec 2026). The same project also holds tables of an older test app in the `public` schema (profiles, requests, …) and its own sign-up trigger; they don't touch `crm` and are left alone. Free projects pause after about a week without use.

## Target: Hostinger Node.js app at app.agsservices.in (P9)

| Setting | Value |
| --- | --- |
| Node.js | 22 LTS |
| Install | `corepack enable && pnpm install --frozen-lockfile` |
| Build | `pnpm build` |
| Start | `pnpm start` (port from Hostinger's `PORT`) |
| Root folder | `04_Platform-Nextjs-Supabase/crm/web` |
| Environment | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (from Supabase → Project Settings → API), `NEXT_PUBLIC_SITE_URL=https://app.agsservices.in` (for Google sign-in). Never the service-role key. |
| Health check | `https://app.agsservices.in/api/health` → `{"ok":true}` |

Hostinger limits that the app already respects: 120 s per request (import stops at 80 s), no WebSockets (no realtime features used), fonts served from the app itself.

## Release steps (when approved)

1. Owner actions 1–4 done (`OWNER_ACTIONS.md`).
2. All checks green on GitHub.
3. Merge `platform/p1` into `main` with a pull request.
4. Set up the Hostinger app with the table above; point `app.agsservices.in` to it.
5. Open `/api/health`, sign in, create a test request, take a test payment, print the receipt.
6. Keep the release zip in `releases/` and update `VERSIONS.md`.

## Rollback

Hostinger: redeploy the previous commit. Database: migrations are forward-only; restore from the backup taken in OWNER_ACTIONS 3 only with the owner.
