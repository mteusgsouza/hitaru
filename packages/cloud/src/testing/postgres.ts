import { PGlite } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';
import type { RpcClient } from '../SupabaseSync';

const MIGRATIONS = new URL('../../../../supabase/migrations/', import.meta.url);

/** O que o Supabase já traz pronto e as migrações usam. */
const SUPABASE = `
create role anon; create role authenticated;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
`;

/** Um Postgres de verdade, em memória, com as migrações do projeto. */
export async function openPostgres() {
  const db = new PGlite();
  await db.exec(SUPABASE);
  for (const file of readdirSync(MIGRATIONS).sort()) await db.exec(readFileSync(new URL(file, MIGRATIONS), 'utf8'));

  /** Roda como o Supabase rodaria um pedido desta pessoa; null = sem login. */
  const as = <T>(userId: string | null, sql: string, params: unknown[] = []) =>
    db.transaction(async (tx) => {
      await tx.query(`select set_config('request.jwt.sub', $1, true)`, [userId ?? '']);
      await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
      return (await tx.query<T>(sql, params)).rows;
    });

  const clientOf = (userId: string | null): RpcClient => ({
    async rpc(name, args) {
      const names = Object.keys(args);
      const sql = `select * from public.${name}(${names.map((n, i) => `${n} => $${i + 1}`).join(', ')})`;
      try {
        return { data: await as(userId, sql, Object.values(args)), error: null, status: 200 };
      } catch (e) {
        return { data: null, error: { message: (e as Error).message, code: (e as { code?: string }).code }, status: 400 };
      }
    },
  });

  const addUser = async (id: string) => void (await db.query('insert into auth.users values ($1)', [id]));
  return { db, as, clientOf, addUser };
}
