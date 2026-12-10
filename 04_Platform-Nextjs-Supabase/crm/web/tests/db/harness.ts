// Test harness: a fresh Postgres (PGlite) with the Supabase stand-ins and every CRM migration applied.
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const MIGRATIONS = join(__dirname, '../../../supabase/migrations');

export type Db = PGlite;

/** Migrations run one file at a time, each in its own transaction, like `supabase db push`. */
export async function freshDb(upTo?: string): Promise<Db> {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(readFileSync(join(__dirname, 'supabase-shim.sql'), 'utf8'));
  const files = readdirSync(MIGRATIONS).filter(f => f.endsWith('.sql')).sort();
  for (const f of files) {
    if (upTo && f > upTo) break;
    try {
      await db.exec(`begin;\n${readFileSync(join(MIGRATIONS, f), 'utf8')}\ncommit;`);
    } catch (e) {
      await db.exec('rollback').catch(() => {});
      throw new Error(`Migration ${f} failed: ${(e as Error).message}`);
    }
  }
  return db;
}

/** Create a login (auth.users row). The CRM trigger adds the staff row. */
export async function addUser(db: Db, email: string, name = email.split('@')[0]): Promise<string> {
  const r = await db.query<{ id: string }>(`insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id`, [email, { name }]);
  return r.rows[0].id;
}

/** Make a staff member active with a role (as the database owner, bypassing RLS). */
export async function setStaff(db: Db, id: string, role: string, active = true) {
  await db.query(`update crm.staff set role = $2::crm.staff_role, active = $3 where id = $1`, [id, role, active]);
}

/** Run queries as a signed-in user, with row security applied, exactly as the app does through Supabase. */
export async function as<T>(db: Db, userId: string | null, fn: (q: Db['query']) => Promise<T>): Promise<T> {
  await db.exec(`set role ${userId ? 'authenticated' : 'anon'}`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [userId ?? '']);
  try {
    return await fn(db.query.bind(db) as Db['query']);
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
  }
}

/** Expect a query to be refused (an error) when run as this user. */
export async function refused(db: Db, userId: string | null, sql: string, params: unknown[] = []): Promise<string> {
  try {
    await as(db, userId, q => q(sql, params));
  } catch (e) {
    return (e as Error).message;
  }
  throw new Error(`Expected this to be refused, but it worked: ${sql}`);
}

export const one = async <T = Record<string, unknown>>(db: Db, sql: string, params: unknown[] = []) =>
  (await db.query<T>(sql, params)).rows[0];
