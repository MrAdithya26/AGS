import { addUser, setStaff, one, as, type Db } from './harness';

export type People = { owner: string; manager: string; counter: string; counter2: string; viewer: string; accountant: string; stranger: string };

/** Owner (first login), a manager, two counter staff, a viewer, an accountant (all invited by email first)
 *  and a signed-up stranger, who becomes a customer account, not staff. */
export async function people(db: Db): Promise<People> {
  const owner = await addUser(db, 'owner@test.local', 'Owner');
  for (const e of ['manager', 'counter', 'counter2', 'viewer', 'accounts'])
    await db.query(`insert into crm.staff_invites (email, role) values ($1, 'viewer')`, [`${e}@test.local`]);
  const manager = await addUser(db, 'manager@test.local', 'Manager');
  const counter = await addUser(db, 'counter@test.local', 'Counter');
  const counter2 = await addUser(db, 'counter2@test.local', 'Counter Two');
  const viewer = await addUser(db, 'viewer@test.local', 'Viewer');
  const accountant = await addUser(db, 'accounts@test.local', 'Accounts');
  const stranger = await addUser(db, 'stranger@test.local', 'Stranger');
  await setStaff(db, manager, 'manager');
  await setStaff(db, counter, 'counter');
  await setStaff(db, counter2, 'counter');
  await setStaff(db, viewer, 'viewer');
  await setStaff(db, accountant, 'accountant');
  return { owner, manager, counter, counter2, viewer, accountant, stranger };
}

export const deptId = async (db: Db, code: string) =>
  (await one<{ id: string }>(db, `select id from crm.departments where code = $1`, [code])).id;

/** A customer and a job created by `who`, through row security. */
export async function job(db: Db, who: string, dept = 'TTD', fee = 30000, charge = 10000) {
  const d = await deptId(db, dept);
  return as(db, who, async q => {
    const c = (await q<{ id: string }>(`insert into crm.customers (name, mobile) values ('Ravi', '9876543210') returning id`)).rows[0].id;
    const j = (await q<{ id: string; number: string }>(
      `insert into crm.jobs (department_id, customer_id, govt_fee, service_charge) values ($1, $2, $3, $4) returning id, number`, [d, c, fee, charge])).rows[0];
    return { customerId: c, jobId: j.id, number: j.number };
  });
}

export const pay = (db: Db, who: string, jobId: string, amount: number, kind = 'receipt', extra: Record<string, unknown> = {}) =>
  as(db, who, async q => (await q<{ id: string; receipt_no: string; at: string; received_by: string }>(
    `insert into crm.payments (job_id, kind, amount, mode, at, received_by, idempotency_key)
     values ($1, $2, $3, 'Cash', coalesce($4::timestamptz, now()), $5, $6) returning id, receipt_no, at, received_by`,
    [jobId, kind, amount, extra.at ?? null, extra.received_by ?? null, extra.idempotency_key ?? null])).rows[0]);
