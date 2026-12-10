// Request numbers AGS-<DEPT>-<DDMMYY>-<NNNN> (master plan 2.1).
import { describe, it, expect, beforeAll } from 'vitest';
import { freshDb, as, one, type Db } from './harness';
import { people, deptId, type People } from './fixtures';

const istDDMMYY = (d = new Date()) => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: '2-digit' }).formatToParts(d);
  const g = (t: string) => p.find(x => x.type === t)!.value;
  return g('day') + g('month') + g('year');
};

describe('request numbering', () => {
  let db: Db; let p: People;
  beforeAll(async () => { db = await freshDb(); p = await people(db); });

  const newJob = (who: string, dept: string, createdAt?: string) => deptId(db, dept).then(d => as(db, who, async q =>
    (await q<{ number: string }>(`insert into crm.jobs (department_id, created_at) values ($1, coalesce($2::timestamptz, now())) returning number`, [d, createdAt ?? null])).rows[0].number));

  it('every department has a 3-letter plan code', async () => {
    const r = await db.query<{ code: string; short_code: string | null }>(`select code, short_code from crm.departments`);
    for (const d of r.rows) expect(d.short_code, d.code).toMatch(/^[A-Z]{3}$/);
    const map = Object.fromEntries(r.rows.map(d => [d.code, d.short_code]));
    expect(map).toMatchObject({ TTD: 'TTD', TRAIN: 'TRN', FLIGHT: 'FLT', AADHAAR: 'ADH', PASSPORT: 'PSP', CERTIFICATES: 'CRT', BILL_PAYMENTS: 'BIL', COUNTER: 'CTR', OTHER: 'OTH' });
  });

  it('uses AGS-<DEPT>-<DDMMYY>-<NNNN> in India time and counts per department', async () => {
    const day = istDDMMYY();
    expect(await newJob(p.counter, 'TTD')).toBe(`AGS-TTD-${day}-0001`);
    expect(await newJob(p.counter, 'TTD')).toBe(`AGS-TTD-${day}-0002`);
    expect(await newJob(p.counter, 'PAN')).toBe(`AGS-PAN-${day}-0001`);
    expect(await newJob(p.counter2, 'TTD')).toBe(`AGS-TTD-${day}-0003`);
  });

  it('restarts every day (dated by the India date of the booking)', async () => {
    // 1 Jan 2026 23:30 IST is still 1 Jan in India although it is 18:00 UTC
    expect(await newJob(p.owner, 'BUS', '2026-01-01T23:30:00+05:30')).toBe('AGS-BUS-010126-0001');
    expect(await newJob(p.owner, 'BUS', '2026-01-02T00:10:00+05:30')).toBe('AGS-BUS-020126-0001');
    expect(await newJob(p.owner, 'BUS', '2026-01-01T09:00:00+05:30')).toBe('AGS-BUS-010126-0002');
  });

  it('counter staff cannot backdate a booking (number uses today)', async () => {
    expect(await newJob(p.counter, 'TRANSPORT_RTO', '2025-05-05T10:00:00+05:30')).toBe(`AGS-RTO-${istDDMMYY()}-0001`);
  });

  it('skips a number that already exists (imported from the Sheet edition)', async () => {
    const day = istDDMMYY(); const d = await deptId(db, 'TAX_BUSINESS');
    await as(db, p.owner, q => q(`insert into crm.jobs (department_id, number) values ($1, $2)`, [d, `AGS-TAX-${day}-0001`]));
    expect(await newJob(p.counter, 'TAX_BUSINESS')).toBe(`AGS-TAX-${day}-0002`);
  });

  it('keeps old numbers working (TTD-2611-0001 style) and never renumbers them', async () => {
    const d = await deptId(db, 'TTD');
    await as(db, p.owner, q => q(`insert into crm.jobs (department_id, number) values ($1, 'TTD-2611-0042')`, [d]));
    expect((await one<{ n: number }>(db, `select count(*)::int n from crm.jobs where number = 'TTD-2611-0042'`)).n).toBe(1);
  });

  it('new departments from the plan exist but stay switched off until the owner adds services', async () => {
    const r = await db.query<{ short_code: string; active: boolean; steps: number }>(
      `select d.short_code, d.active, (select count(*)::int from crm.workflow_steps w where w.department_id = d.id) steps
       from crm.departments d where d.short_code in ('TMP','HTL','SCH','EDU','EPF','LND','VEH')`);
    expect(r.rows.map(x => x.short_code).sort()).toEqual(['EDU', 'EPF', 'HTL', 'LND', 'SCH', 'TMP', 'VEH']);
    for (const x of r.rows) { expect(x.active).toBe(false); expect(x.steps).toBeGreaterThan(0); }
  });
});
