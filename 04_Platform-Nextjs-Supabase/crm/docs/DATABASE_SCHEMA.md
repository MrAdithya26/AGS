# Database schema (schema `crm`)

Migrations in `supabase/migrations/` run in number order. Never edit an applied migration; add a new one.

| Migration | Adds |
| --- | --- |
| 0001 crm_core | all core tables: branches, staff, departments, services, workflow_steps, families, customers, customer_ids, jobs, job_events, payments, cash_closings, portal_accounts, wallet_txns, messages, tasks, leads, audit_log, settings and more |
| 0002 crm_security | RLS policies, `is_staff()`, `is_admin()`, `my_role()`, new-user rule (first login = owner) |
| 0003 seed_catalogue | 19 departments and starter services (from Sheet edition 3.0) |
| 0004 customer360 | encrypted ID numbers (`add_customer_id`, `reveal_customer_id`), audit trigger |
| 0005 workflows_fields | form fields per department, audit on catalogue tables |
| 0006 jobs_engine | job numbering and money triggers, payment sync to jobs |
| 0007 accounts | payment checks, `cash_expected`, `wallet_balances` |
| 0008 dashboard_reports | `job_view`, `dashboard()`, `report()` |
| 0009 job_number_skip_taken | numbering skips numbers already used |
| 0010 ttd_assistant | `ttd_devotees()` for the TTD Assistant (logged, working staff only) |
| 0011 platform_p1_security_numbering | see below (applied to `ags-staging` on 15 Dec 2026) |
| 0012 customer_portal | see below (applied to `ags-staging` on 16 Dec 2026) |

## 0011 in short

- `departments.short_code` (3 capital letters) and 7 new inactive departments (TMP, HTL, SCH, EDU, EPF, LND, VEH).
- `request_counters(dept_code, day, last)` and `finance_counters(series, fy, last)` – only database functions write them.
- `fy_code(timestamptz)` → `'2627'` for 1 Apr 2026 – 31 Mar 2027.
- Jobs: number, created_at, created_by can't change; paid/refunded only via payments; service charge and discount locked after payment except owner/manager; every price change logged in `job_events`.
- Payments: insert-only; staff can't backdate or record for someone else; refunds ≤ money held; `idempotency_key` unique; receipt numbers `AGS-RCP-2627-00001`, refunds `AGS-RFD-…`.
- `cash_expected` shows only your own figures unless owner/manager/accountant.
- Dashboard monthly chart starts on the 1st of the month in India time.

## 0012 in short

- `staff_invites(email, role, name, …)` and `invite_staff(email, role, name)` (owner only). New-user rule: first login = owner, invited email = staff, anyone else = `customer_accounts(user_id, customer_id, email)`.
- `my_customer_id()`, `staff_uid()` (staff id or null for customers, used in triggers).
- New columns: `customers.relation`, `job_events.public`, `customer_files.job_id / source / consent_at`; `job_documents.file_id` now clears itself when a file is deleted.
- Portal functions: `portal_me`, `portal_save_profile`, `portal_requests`, `portal_request`, `portal_services`, `portal_new_request`, `portal_family`, `portal_add_family_member`, `portal_remove_family_member`, `portal_add_file`, `portal_files`, `portal_data_request`.
- Public: `track_request(number, last4)` with `track_attempts` (lock after 5 wrong tries in 15 minutes).
- Files: storage rules for `crm-files/portal/<customer id>/…`; trigger sets `delete_after` 30 days after the request is finished; `files_due()` and `files_deleted(ids)` for owner/manager.
- Every `crm` function is closed to PUBLIC/anon and granted one by one.

Every `crm` table has RLS turned on (checked by a test). Anonymous users have no rights on `crm` tables and can run only `track_request()`.
