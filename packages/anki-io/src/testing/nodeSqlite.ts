import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { SqlValue } from '@hitaru/db';
import type { OpenSqlite } from '../engine';

/** SQLite do Node sobre um arquivo temporário, para ler e gravar coleções de verdade nos testes. */
export const openNodeSqlite: OpenSqlite = async (bytes) => {
  const dir = mkdtempSync(join(tmpdir(), 'hitaru-anki-'));
  const path = join(dir, 'collection');
  if (bytes) writeFileSync(path, bytes);
  const db = new DatabaseSync(path);
  return {
    exec: async (sql) => db.exec(sql),
    run: async (sql, params) => void db.prepare(sql).run(...params),
    all: async <Row>(sql: string, params: SqlValue[] = []) => db.prepare(sql).all(...params) as Row[],
    serialize: async () => new Uint8Array(readFileSync(path)),
    close: async () => {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
};
