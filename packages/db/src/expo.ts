import { openDatabaseAsync } from 'expo-sqlite';
import type { SqlDatabase, SqlValue } from './database';

/** Abre (ou cria) o banco do app no dispositivo. */
export async function openExpoDatabase(name = 'hitaru.db'): Promise<SqlDatabase> {
  const db = await openDatabaseAsync(name);
  await db.execAsync('PRAGMA journal_mode = WAL');
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params) => void (await db.runAsync(sql, params)),
    all: <Row>(sql: string, params: SqlValue[] = []) => db.getAllAsync<Row>(sql, params),
  };
}
