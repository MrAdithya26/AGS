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

**Who becomes staff (migration 0012):** only the very first login (the owner) and emails the owner adds on the Staff page. Everyone else who signs in becomes a **customer account** and sees only My AGS.

## Customers (migration 0012)

- Customers never read staff tables. Every portal screen calls a `portal_*` database function that first looks up the signed-in customer (`my_customer_id()`) and returns only their own data. These functions run with the database owner's rights on purpose, so each one is written to filter by the customer and is covered by tests (`tests/db/portal.test.ts`).
- A login is linked to an existing counter record only when the verified email **and** the 10-digit mobile number both match. Otherwise a new customer record is made; staff can merge later.
- Customers can't change their name or mobile once linked (staff do it), so a login can't take over someone else's record.
- Internal staff notes and staff names never reach the customer; only notes ticked "customer can see".
- Uploads go to `crm-files/portal/<customer id>/…`; storage rules let a customer add and open only that folder. Consent is required for each file; files are deleted 30 days after the request is finished.
- **Public tracking** (`/t`) needs the request number **and** the last 4 digits of the mobile. It shows the status, steps and dates only: no money, no full name (`R***`). Wrong and unknown numbers get the same answer; 5 wrong tries lock that number for 15 minutes.
- Anonymous visitors can run only `track_request()`. Every other `crm` function is closed to the public (`revoke … from public, anon`); **every new migration that adds a function must repeat that revoke**.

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
