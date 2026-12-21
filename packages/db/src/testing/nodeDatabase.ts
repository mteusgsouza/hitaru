import { DatabaseSync } from 'node:sqlite';
import type { SqlDatabase, SqlValue } from '../database';

/** SQLite de verdade no Node (`node:sqlite`), para testar os repositórios sem aparelho. */
export function openNodeDatabase(path = ':memory:') {
  const db = new DatabaseSync(path);
  return {
    exec: async (sql) => db.exec(sql),
    run: async (sql, params) => void db.prepare(sql).run(...params),
    all: async <Row>(sql: string, params: SqlValue[] = []) => db.prepare(sql).all(...params) as Row[],
    close: () => db.close(),
  } satisfies SqlDatabase & { close(): void };
}
