import { describe, it, expect, beforeAll } from 'vitest';
import { freshDb, addUser, one, type Db } from './harness';

describe('migrations', () => {
  let db: Db;
  beforeAll(async () => { db = await freshDb(); });

  it('apply cleanly in order and enable RLS on every crm table', async () => {
    const r = await db.query<{ relname: string }>(
      `select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'crm' and c.relkind = 'r' and not c.relrowsecurity`);
    expect(r.rows.map(x => x.relname)).toEqual([]);
  });

  it('seed the department catalogue', async () => {
    const { n } = await one<{ n: number }>(db, `select count(*)::int n from crm.departments`);
    expect(n).toBeGreaterThanOrEqual(19);
  });

  it('make the first login the active owner and later logins customer accounts, not staff (S5)', async () => {
    const a = await addUser(db, 'owner@test.local');
    const b = await addUser(db, 'second@test.local');
    expect(await one(db, `select role::text, active from crm.staff where id = $1`, [a])).toEqual({ role: 'owner', active: true });
    expect(await one(db, `select count(*)::int n from crm.staff where id = $1`, [b])).toEqual({ n: 0 });
    expect(await one(db, `select email from crm.customer_accounts where user_id = $1`, [b])).toEqual({ email: 'second@test.local' });
  });

  it('give anon no access to the crm schema', async () => {
    const { n } = await one<{ n: number }>(db,
      `select count(*)::int n from information_schema.role_table_grants where grantee = 'anon' and table_schema = 'crm'`);
    expect(n).toBe(0);
  });
});
