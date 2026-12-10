# Security

## Principles

1. The database decides. Every rule that protects money, numbers or personal data is a trigger or RLS policy, tested in `web/tests/db/`.
2. The browser only ever has the public (anon) key. The service-role key is never used in the app.
3. Least access per role (`web/src/lib/permissions.ts`): only the owner manages staff; only owner/manager see full ID numbers or import data.
4. No secrets or customer data in Git. `.env*`, `00_Admin-Legal`, `09_Finance`, `private/` stay out.
5. Paid channels (WhatsApp API, SMS, payment gateways) stay off until the owner approves.

## Roles

| Role | Can |
| --- | --- |
| owner | everything, incl. staff and backdated imports |
| manager | everything except staff management |
| counter / agent | create requests, take payments (as themselves, today), see own cash |
| accountant | read money, reports, all cash figures; no new requests |
| viewer | read requests and customers |

New sign-ups become **inactive viewers** and see nothing until the owner switches them on.

## Money rules (migration 0011)

- `paid` / `refunded` on a request only change through the payments table.
- Payments can't be edited or deleted; a mistake is corrected with a refund entry.
- A refund can't be more than the money still held.
- The same idempotency key can't record two payments.
- UPI QR is never proof of payment; staff check the UTR in the bank app (P4).

## Personal data

- Aadhaar/PAN numbers are encrypted in Supabase Vault; screens show the last 4 digits.
- Full-number storage needs a legal check (OWNER_ACTIONS 5).
- Exports with personal data are limited to owner/manager.

## Reporting a problem

Tell the owner; do not post details in WhatsApp groups.
