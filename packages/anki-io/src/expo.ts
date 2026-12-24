import { deserializeDatabaseAsync, openDatabaseAsync } from 'expo-sqlite';
import type { SqlValue } from '@hitaru/db';
import type { OpenSqlite } from './engine';

/** Coleções em memória no expo-sqlite, sem tocar no banco do app. */
export const openExpoSqlite: OpenSqlite = async (bytes) => {
  const options = { useNewConnection: true };
  const db = bytes ? await deserializeDatabaseAsync(bytes, options) : await openDatabaseAsync(':memory:', options);
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params) => void (await db.runAsync(sql, params)),
    all: <Row>(sql: string, params: SqlValue[] = []) => db.getAllAsync<Row>(sql, params),
    serialize: async () => new Uint8Array(await db.serializeAsync()),
    close: () => db.closeAsync(),
  };
};
