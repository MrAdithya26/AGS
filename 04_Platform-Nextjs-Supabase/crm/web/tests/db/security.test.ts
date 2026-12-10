// Money integrity and access rules (audit findings S1, S2, S4, S7, S11).
import { describe, it, expect, beforeAll } from 'vitest';
import { freshDb, as, refused, one, type Db } from './harness';
import { people, job, pay, type People } from './fixtures';

describe('money and access rules', () => {
  let db: Db; let p: People;
  beforeAll(async () => { db = await freshDb(); p = await people(db); });

  describe('jobs (S1)', () => {
    it('counter staff cannot set paid / refunded directly', async () => {
      const { jobId } = await job(db, p.counter);
      const msg = await refused(db, p.counter, `update crm.jobs set paid = 999999 where id = $1`, [jobId]);
      expect(msg).toMatch(/payments/i);
      expect((await one<{ paid: number }>(db, `select paid from crm.jobs where id = $1`, [jobId])).paid).toBe(0);
    });

    it('paid starts at 0 even if the insert says otherwise', async () => {
      const r = await as(db, p.counter, async q => {
        const d = (await q<{ id: string }>(`select id from crm.departments where code = 'PAN'`)).rows[0].id;
        return (await q<{ paid: number }>(`insert into crm.jobs (department_id, paid) values ($1, 50000) returning paid`, [d])).rows[0];
      });
      expect(r.paid).toBe(0);
    });

    it('paid follows the payments table', async () => {
      const { jobId } = await job(db, p.counter);
      await pay(db, p.counter, jobId, 15000);
      await pay(db, p.counter, jobId, 5000);
      expect((await one<{ paid: number }>(db, `select paid from crm.jobs where id = $1`, [jobId])).paid).toBe(20000);
    });

    it('after money is received, only owner/manager can change the price, and every change is on the timeline', async () => {
      const { jobId } = await job(db, p.counter);
      await pay(db, p.counter, jobId, 1000);
      const msg = await refused(db, p.counter, `update crm.jobs set discount = 5000 where id = $1`, [jobId]);
      expect(msg).toMatch(/owner or a manager/i);
      await as(db, p.manager, q => q(`update crm.jobs set discount = 5000 where id = $1`, [jobId]));
      const ev = await one<{ data: { discount: number[] } }>(db, `select data from crm.job_events where job_id = $1 and kind = 'price'`, [jobId]);
      expect(ev.data.discount).toEqual([0, 5000]);
    });

    it('staff can still correct the official fee after payment (TTD Assistant), and it is logged', async () => {
      const { jobId } = await job(db, p.counter, 'TTD', 30000);
      await pay(db, p.counter, jobId, 40000);
      await as(db, p.counter, q => q(`update crm.jobs set govt_fee = 60000, step_key = 'booked' where id = $1`, [jobId]));
      const ev = await one<{ data: { govt_fee: number[] } }>(db, `select data from crm.job_events where job_id = $1 and kind = 'price'`, [jobId]);
      expect(ev.data.govt_fee).toEqual([30000, 60000]);
    });

    it('booking number and created time cannot be changed', async () => {
      const { jobId } = await job(db, p.counter);
      expect(await refused(db, p.owner, `update crm.jobs set number = 'X-1' where id = $1`, [jobId])).toMatch(/cannot be changed/i);
    });
  });

  describe('payments (S2, S4)', () => {
    it('cannot be edited or deleted by anyone through the API', async () => {
      const { jobId } = await job(db, p.counter);
      const r = await pay(db, p.counter, jobId, 1000);
      for (const who of [p.counter, p.owner]) {
        await as(db, who, q => q(`update crm.payments set amount = 1 where id = $1`, [r.id]).catch(() => null));
        await as(db, who, q => q(`delete from crm.payments where id = $1`, [r.id]).catch(() => null));
      }
      expect((await one<{ amount: number }>(db, `select amount from crm.payments where id = $1`, [r.id])).amount).toBe(1000);
    });

    it('counter staff cannot backdate a payment or book it to someone else', async () => {
      const { jobId } = await job(db, p.counter);
      const r = await pay(db, p.counter, jobId, 1000, 'receipt', { at: '2026-01-01T10:00:00+05:30', received_by: p.counter2 });
      expect(new Date(r.at).getFullYear()).toBeGreaterThan(2026 - 1);
      expect(new Date(r.at).getTime()).toBeGreaterThan(Date.now() - 60_000);
      expect(r.received_by).toBe(p.counter);
    });

    it('owner can record an imported (backdated) payment', async () => {
      const { jobId } = await job(db, p.owner);
      const r = await pay(db, p.owner, jobId, 1000, 'receipt', { at: '2026-01-01T10:00:00+05:30' });
      expect(r.at.toString()).toMatch(/2026/);
      expect(new Date(r.at).getTime()).toBeLessThan(Date.now() - 86_400_000);
    });

    it('a refund cannot be more than what is still held', async () => {
      const { jobId } = await job(db, p.counter);
      await pay(db, p.counter, jobId, 10000);
      await pay(db, p.counter, jobId, 6000, 'refund');
      const msg = await refused(db, p.counter, `insert into crm.payments (job_id, kind, amount, mode) values ($1, 'refund', 5000, 'Cash')`, [jobId]);
      expect(msg).toMatch(/more than/i);
    });

    it('the same idempotency key cannot record a payment twice (double tap)', async () => {
      const { jobId } = await job(db, p.counter);
      await pay(db, p.counter, jobId, 1000, 'receipt', { idempotency_key: 'form-abc' });
      const msg = await refused(db, p.counter,
        `insert into crm.payments (job_id, kind, amount, mode, idempotency_key) values ($1, 'receipt', 1000, 'Cash', 'form-abc')`, [jobId]);
      expect(msg).toMatch(/duplicate|unique/i);
    });

    it('receipt numbers use the AGS financial-year format', async () => {
      const { jobId } = await job(db, p.counter);
      const r = await pay(db, p.counter, jobId, 1000);
      expect(r.receipt_no).toMatch(/^AGS-RCP-\d{4}-\d{5}$/);
      const rf = await pay(db, p.counter, jobId, 500, 'refund');
      expect(rf.receipt_no).toMatch(/^AGS-RFD-\d{4}-\d{5}$/);
    });
  });

  describe('other rules', () => {
    it('staff cannot write the number counters directly (S7)', async () => {
      await refused(db, p.counter, `insert into crm.job_counters (prefix, month, last) values ('ZZ', '2612', 5)`);
      await refused(db, p.counter, `insert into crm.request_counters (dept_code, day, last) values ('TTD', current_date, 5)`);
    });

    it('a counter staff member can only see their own expected cash (S11)', async () => {
      expect(await refused(db, p.counter, `select * from crm.cash_expected($1, current_date)`, [p.counter2])).toMatch(/own/i);
      await as(db, p.counter, q => q(`select * from crm.cash_expected($1, current_date)`, [p.counter]));
      await as(db, p.manager, q => q(`select * from crm.cash_expected($1, current_date)`, [p.counter]));
    });

    it('a signed-up stranger sees nothing', async () => {
      const r = await as(db, p.stranger, async q => (await q<{ n: number }>(`select (select count(*) from crm.customers)::int + (select count(*) from crm.jobs)::int + (select count(*) from crm.payments)::int n`)).rows[0].n);
      expect(r).toBe(0);
      await refused(db, p.stranger, `insert into crm.customers (name) values ('x')`);
    });

    it('a viewer can read but not write', async () => {
      await as(db, p.viewer, q => q(`select * from crm.jobs`));
      await refused(db, p.viewer, `insert into crm.customers (name) values ('x')`);
    });

    it('the dashboard adds up real payments for staff', async () => {
      const { jobId } = await job(db, p.counter2, 'PAN', 10000, 5000);
      await pay(db, p.counter2, jobId, 15000);
      const d = await as(db, p.manager, async q => (await q<{ dashboard: { received: number; monthly: { amount: number }[] } }>(
        `select crm.dashboard(current_date - 1, current_date + 1)`)).rows[0].dashboard);
      expect(d.received).toBeGreaterThanOrEqual(15000);
      expect(d.monthly.reduce((a, m) => a + m.amount, 0)).toBeGreaterThan(0);
    });

    it('nobody signed out can read anything', async () => {
      await refused(db, null, `select * from crm.customers`);
    });
  });
});
