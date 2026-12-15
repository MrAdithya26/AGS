// Customer portal, staff invitations, public tracking and customer documents (migration 0012).
import { describe, it, expect, beforeAll } from 'vitest';
import { freshDb, addUser, as, refused, one, type Db } from './harness';
import { people, job, pay, deptId, type People } from './fixtures';

type Q = Db['query'];
const rpc = async <T = unknown>(q: Q, sql: string, params: unknown[] = []) => (await q<{ r: T }>(sql, params)).rows[0]?.r as T;

/** A signed-up customer with a saved profile. */
async function customer(db: Db, email: string, mobile: string, name = 'Lakshmi') {
  const id = await addUser(db, email, name);
  const c = await as(db, id, q => rpc<{ id: string }>(q, `select crm.portal_save_profile($1) r`, [{ name, mobile, preferred_lang: 'te' }]));
  return { uid: id, cid: c.id };
}

const closedStep = async (db: Db, dept = 'TTD') =>
  (await one<{ key: string }>(db, `select key from crm.workflow_steps where department_id = $1 and outcome = 'success' order by sort limit 1`, [await deptId(db, dept)])).key;

describe('customer portal', () => {
  let db: Db; let p: People;
  beforeAll(async () => { db = await freshDb(); p = await people(db); });

  describe('who becomes staff', () => {
    it('invited emails become staff with the invited role', async () => {
      await as(db, p.owner, q => q(`select crm.invite_staff('New.Counter@Test.local', 'counter', 'Sita')`));
      const id = await addUser(db, 'new.counter@test.local');
      expect(await one(db, `select name, role::text, active from crm.staff where id = $1`, [id])).toEqual({ name: 'Sita', role: 'counter', active: true });
      expect(await one(db, `select count(*)::int n from crm.customer_accounts where user_id = $1`, [id])).toEqual({ n: 0 });
    });

    it('the owner can turn an existing customer login into staff; nobody else can invite', async () => {
      const id = await addUser(db, 'later.staff@test.local');
      expect(await refused(db, p.manager, `select crm.invite_staff('later.staff@test.local', 'counter')`)).toMatch(/only the owner/i);
      expect((await as(db, p.owner, q => q(`select crm.invite_staff('later.staff@test.local', 'agent') r`))).rows[0]).toEqual({ r: 'added' });
      expect(await one(db, `select role::text from crm.staff where id = $1`, [id])).toEqual({ role: 'agent' });
      expect(await one(db, `select count(*)::int n from crm.customer_accounts where user_id = $1`, [id])).toEqual({ n: 0 });
    });
  });

  describe('isolation', () => {
    it('a customer cannot read or write any staff table directly', async () => {
      const c = await customer(db, 'iso@test.local', '9000000001');
      await job(db, p.counter);
      const n = await as(db, c.uid, async q => (await q<{ n: number }>(
        `select (select count(*) from crm.customers)::int + (select count(*) from crm.jobs)::int + (select count(*) from crm.payments)::int
              + (select count(*) from crm.job_events)::int + (select count(*) from crm.customer_files)::int + (select count(*) from crm.staff)::int n`)).rows[0].n);
      expect(n).toBe(0);
      await refused(db, c.uid, `insert into crm.jobs (department_id) values ($1)`, [await deptId(db, 'PAN')]);
      await refused(db, c.uid, `update crm.customers set name = 'x' where id = $1`, [c.cid]).catch(() => 'no rows');
      expect(await one(db, `select name from crm.customers where id = $1`, [c.cid])).toEqual({ name: 'Lakshmi' });
    });

    it('sees only their own requests, never another customer’s', async () => {
      const a = await customer(db, 'a@test.local', '9000000002', 'Anil');
      const b = await customer(db, 'b@test.local', '9000000003', 'Bhavani');
      const svc = (await one<{ id: string }>(db, `select id from crm.services where active order by name limit 1`)).id;
      const num = await as(db, a.uid, q => rpc<string>(q, `select crm.portal_new_request($1) r`, [svc]));
      expect(await as(db, b.uid, q => rpc(q, `select crm.portal_request($1) r`, [num]))).toBeNull();
      expect((await as(db, b.uid, q => q(`select * from crm.portal_requests()`))).rows).toHaveLength(0);
      expect((await as(db, a.uid, q => q(`select number from crm.portal_requests()`))).rows).toEqual([{ number: num }]);
    });

    it('staff logins get nothing from the portal functions', async () => {
      expect(await as(db, p.counter, q => rpc(q, `select crm.portal_me() r`))).toBeNull();
      await refused(db, p.counter, `select crm.portal_new_request(gen_random_uuid())`);
    });
  });

  describe('profile linking', () => {
    it('links to the counter record only when both email and mobile match', async () => {
      const staffMade = await as(db, p.counter, async q => (await q<{ id: string }>(
        `insert into crm.customers (name, mobile, email) values ('Ravi Kumar', '+91 98765 11111', 'ravi@test.local') returning id`)).rows[0].id);
      const good = await customer(db, 'ravi@test.local', '9876511111', 'Ravi');
      expect(good.cid).toBe(staffMade);
      expect(await one(db, `select name from crm.customers where id = $1`, [staffMade])).toEqual({ name: 'Ravi Kumar' });   // name stays as staff typed it

      await as(db, p.counter, q => q(`insert into crm.customers (name, mobile, email) values ('Uma', '9876522222', 'uma@test.local')`));
      const wrongMobile = await customer(db, 'uma@test.local', '9876533333', 'Uma');
      expect(await one(db, `select name, tags from crm.customers where id = $1`, [wrongMobile.cid])).toEqual({ name: 'Uma', tags: ['portal'] });
    });

    it('records when consent changes', async () => {
      const c = await customer(db, 'consent@test.local', '9000000004');
      const r = await as(db, c.uid, q => rpc<{ consent_whatsapp: boolean; consent_at: string | null }>(q,
        `select crm.portal_save_profile($1) r`, [{ consent_whatsapp: true, preferred_lang: 'en' }]));
      expect(r.consent_whatsapp).toBe(true);
      expect(r.consent_at).not.toBeNull();
    });
  });

  describe('requests', () => {
    it('a portal request gets an AGS number, prices from the service, documents and the customer note', async () => {
      const c = await customer(db, 'req@test.local', '9000000005');
      const fam = await as(db, c.uid, q => rpc<string>(q, `select crm.portal_add_family_member($1) r`, [{ name: 'Amma', relation: 'Mother' }]));
      const other = await customer(db, 'other@test.local', '9000000006');
      const stranger = await as(db, other.uid, q => rpc<string>(q, `select crm.portal_add_family_member($1) r`, [{ name: 'Not yours' }]));
      const svc = await one<{ id: string; service_charge: number; pricing_unit: string }>(db,
        `select id, service_charge, pricing_unit from crm.services where active and pricing_unit = 'person' limit 1`);
      await db.query(`update crm.services set docs_required = '{Aadhaar}' where id = $1`, [svc.id]);
      const num = await as(db, c.uid, q => rpc<string>(q, `select crm.portal_new_request($1, $2, null, 'Please call after 6 pm') r`, [svc.id, [fam, stranger]]));
      expect(num).toMatch(/^AGS-[A-Z]{3}-\d{6}-\d{4}$/);
      const j = await one<{ created_by: string | null; persons: number; service_charge: number; contact_channel: string }>(db,
        `select created_by, persons, service_charge, contact_channel from crm.jobs where number = $1`, [num]);
      expect(j).toEqual({ created_by: null, persons: 2, service_charge: svc.service_charge * 2, contact_channel: 'portal' });
      const d = await as(db, c.uid, q => rpc<{ people: { name: string }[]; documents: { name: string }[]; timeline: { kind: string; note: string }[] }>(q,
        `select crm.portal_request($1) r`, [num]));
      expect(d.people.map(x => x.name).sort()).toEqual(['Amma', 'Lakshmi']);
      expect(d.documents).toEqual([{ name: 'Aadhaar', received: false, uploaded: false }]);
      expect(d.timeline.find(x => x.kind === 'note')?.note).toBe('Please call after 6 pm');
    });

    it('internal staff notes never reach the customer; notes marked for the customer do', async () => {
      const c = await customer(db, 'notes@test.local', '9000000007');
      const svc = (await one<{ id: string }>(db, `select id from crm.services where active limit 1`)).id;
      const num = await as(db, c.uid, q => rpc<string>(q, `select crm.portal_new_request($1) r`, [svc]));
      const jid = (await one<{ id: string }>(db, `select id from crm.jobs where number = $1`, [num])).id;
      await as(db, p.counter, q => q(`insert into crm.job_events (job_id, kind, note, actor) values ($1, 'note', 'customer was rude', $2),
                                                                           ($1, 'note', 'Slot confirmed for Friday', $2)`, [jid, p.counter]));
      await as(db, p.counter, q => q(`update crm.job_events set public = true where job_id = $1 and note like 'Slot%'`, [jid]));
      const d = await as(db, c.uid, q => rpc<{ timeline: { note: string | null }[] }>(q, `select crm.portal_request($1) r`, [num]));
      const notes = d.timeline.map(x => x.note).filter(Boolean);
      expect(notes).toEqual(['Slot confirmed for Friday']);
    });

    it('cannot ask for an inactive service or a past date', async () => {
      const c = await customer(db, 'rules@test.local', '9000000008');
      const off = (await one<{ id: string }>(db, `select s.id from crm.services s join crm.departments d on d.id = s.department_id where s.active limit 1`)).id;
      await db.query(`update crm.services set active = false where id = $1`, [off]);
      expect(await refused(db, c.uid, `select crm.portal_new_request($1)`, [off])).toMatch(/not available/i);
      await db.query(`update crm.services set active = true where id = $1`, [off]);
      expect(await refused(db, c.uid, `select crm.portal_new_request($1, '{}', '2020-01-01')`, [off])).toMatch(/later date/i);
    });
  });

  describe('public tracking', () => {
    it('shows status for the right number + mobile, without money or full name', async () => {
      const { number } = await job(db, p.counter);   // customer Ravi, mobile 9876543210
      const r = await as(db, null, q => rpc<Record<string, unknown>>(q, `select crm.track_request($1, '3210') r`, [number.toLowerCase()]));
      expect(r.number).toBe(number);
      expect(r.name).toBe('R***');
      expect(r).not.toHaveProperty('total');
      expect(r).not.toHaveProperty('paid');
      expect(Array.isArray(r.steps)).toBe(true);
    });

    it('wrong digits and unknown numbers get the same empty answer, then a 15-minute lock', async () => {
      const { number } = await job(db, p.counter);
      expect(await as(db, null, q => rpc(q, `select crm.track_request('AGS-XXX-010101-0001', '3210') r`))).toBeNull();
      for (let i = 0; i < 5; i++) expect(await as(db, null, q => rpc(q, `select crm.track_request($1, '0000') r`, [number]))).toBeNull();
      expect(await refused(db, null, `select crm.track_request($1, '3210')`, [number])).toMatch(/too many/i);
    });

    it('anon can run only the tracking function', async () => {
      expect(await refused(db, null, `select crm.dashboard(current_date, current_date)`)).toMatch(/permission denied/i);
      expect(await refused(db, null, `select crm.portal_me()`)).toMatch(/permission denied/i);
      expect(await refused(db, null, `select * from crm.jobs`)).toMatch(/permission denied/i);
    });
  });

  describe('documents', () => {
    it('a customer can store files only in their own folder, with consent', async () => {
      const c = await customer(db, 'docs@test.local', '9000000009');
      const other = await customer(db, 'docs2@test.local', '9000000010');
      const mine = `portal/${c.cid}/aadhaar.pdf`;
      await as(db, c.uid, q => q(`insert into storage.objects (bucket_id, name) values ('crm-files', $1)`, [mine]));
      await refused(db, c.uid, `insert into storage.objects (bucket_id, name) values ('crm-files', $1)`, [`portal/${other.cid}/x.pdf`]);
      await refused(db, c.uid, `insert into storage.objects (bucket_id, name) values ('crm-files', 'staff/x.pdf')`);
      expect(await refused(db, c.uid, `select crm.portal_add_file($1, 'Aadhaar')`, [mine])).toMatch(/agree/i);
      expect(await refused(db, other.uid, `select crm.portal_add_file($1, 'Aadhaar', null, true)`, [mine])).toMatch(/not allowed/i);
      await as(db, c.uid, q => q(`select crm.portal_add_file($1, 'Aadhaar', null, true)`, [mine]));
      expect((await as(db, other.uid, q => q(`select name from storage.objects`))).rows).toHaveLength(0);
      expect((await as(db, c.uid, q => q(`select kind from crm.portal_files()`))).rows).toEqual([{ kind: 'Aadhaar' }]);
    });

    it('files for a request get a delete date 30 days after it is finished; owner/manager remove them', async () => {
      const c = await customer(db, 'del@test.local', '9000000011');
      const svc = (await one<{ id: string }>(db, `select s.id from crm.services s join crm.departments d on d.id = s.department_id where s.active and d.code = 'TTD' limit 1`)).id;
      await db.query(`update crm.services set docs_required = '{Photo}' where id = $1`, [svc]);
      const num = await as(db, c.uid, q => rpc<string>(q, `select crm.portal_new_request($1) r`, [svc]));
      const path = `portal/${c.cid}/photo.jpg`;
      await as(db, c.uid, async q => {
        await q(`insert into storage.objects (bucket_id, name) values ('crm-files', $1)`, [path]);
        await q(`select crm.portal_add_file($1, 'Photo', $2, true)`, [path, num]);
      });
      const jid = (await one<{ id: string }>(db, `select id from crm.jobs where number = $1`, [num])).id;
      expect(await one(db, `select (file_id is not null) linked from crm.job_documents where job_id = $1`, [jid])).toEqual({ linked: true });
      expect(await one(db, `select delete_after from crm.customer_files where storage_path = $1`, [path])).toEqual({ delete_after: null });
      await as(db, p.counter, async q => q(`update crm.jobs set step_key = $2 where id = $1`, [jid, await closedStep(db)]));
      const due = await one<{ days: number }>(db, `select (delete_after - (now() at time zone 'Asia/Kolkata')::date) days from crm.customer_files where storage_path = $1`, [path]);
      expect(due.days).toBe(30);

      await db.query(`update crm.customer_files set delete_after = current_date - 1 where storage_path = $1`, [path]);
      expect((await as(db, p.counter, q => q(`select * from crm.files_due()`))).rows).toHaveLength(0);
      const ids = (await as(db, p.manager, q => q<{ id: string }>(`select id from crm.files_due()`))).rows.map(r => r.id);
      expect(ids).toHaveLength(1);
      await refused(db, p.counter, `select crm.files_deleted($1)`, [ids]);
      expect((await as(db, p.manager, q => q(`select crm.files_deleted($1) r`, [ids]))).rows[0]).toEqual({ r: 1 });
      expect(await one(db, `select file_id from crm.job_documents where job_id = $1`, [jid])).toEqual({ file_id: null });
    });
  });

  describe('family and privacy', () => {
    it('members can be added and removed only within your own family', async () => {
      const c = await customer(db, 'fam@test.local', '9000000012');
      const other = await customer(db, 'fam2@test.local', '9000000013');
      const m = await as(db, c.uid, q => rpc<string>(q, `select crm.portal_add_family_member($1) r`, [{ name: 'Nanna', relation: 'Father' }]));
      expect((await as(db, c.uid, q => q(`select name, relation from crm.portal_family()`))).rows).toEqual([{ name: 'Nanna', relation: 'Father' }]);
      expect((await as(db, other.uid, q => q(`select * from crm.portal_family()`))).rows).toHaveLength(0);
      await refused(db, other.uid, `select crm.portal_remove_family_member($1)`, [m]);
      await as(db, c.uid, q => q(`select crm.portal_remove_family_member($1)`, [m]));
      expect((await as(db, c.uid, q => q(`select * from crm.portal_family()`))).rows).toHaveLength(0);
    });

    it('a privacy request becomes a task for the team, once', async () => {
      const c = await customer(db, 'priv@test.local', '9000000014');
      await as(db, c.uid, q => q(`select crm.portal_data_request('delete', 'I moved away')`));
      expect(await one(db, `select title from crm.tasks where customer_id = $1`, [c.cid])).toEqual({ title: 'Privacy: customer asks to delete their data – I moved away' });
      expect(await refused(db, c.uid, `select crm.portal_data_request('copy')`)).toMatch(/already/i);
    });
  });

  it('staff screens still work: payments by staff on a portal request', async () => {
    const c = await customer(db, 'pay@test.local', '9000000015');
    const svc = (await one<{ id: string }>(db, `select id from crm.services where active limit 1`)).id;
    const num = await as(db, c.uid, q => rpc<string>(q, `select crm.portal_new_request($1) r`, [svc]));
    const jid = (await one<{ id: string }>(db, `select id from crm.jobs where number = $1`, [num])).id;
    await pay(db, p.counter, jid, 5000);
    const d = await as(db, c.uid, q => rpc<{ paid: number; payments: { receipt_no: string }[] }>(q, `select crm.portal_request($1) r`, [num]));
    expect(d.paid).toBe(5000);
    expect(d.payments[0].receipt_no).toMatch(/^AGS-RCP-\d{4}-\d{5}$/);
  });
});
