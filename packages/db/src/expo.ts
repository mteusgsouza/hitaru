import { openDatabaseAsync } from 'expo-sqlite';
import type { SqlDatabase, SqlValue } from './database';

/**
 * Teto do cache de páginas, em KiB; só cresce conforme o uso. Com os 2 MB padrão, um histórico de
 * dezenas de milhares de respostas não cabe, e na web cada consulta relê tudo do disco.
 */
const CACHE_KIB = 16_000;

/** Abre (ou cria) o banco do app no dispositivo. */
export async function openExpoDatabase(name = 'hitaru.db'): Promise<SqlDatabase> {
  const db = await openDatabaseAsync(name);
  await db.execAsync('PRAGMA journal_mode = WAL');
  await db.execAsync(`PRAGMA cache_size = -${CACHE_KIB}`);
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params) => void (await db.runAsync(sql, params)),
    all: <Row>(sql: string, params: SqlValue[] = []) => db.getAllAsync<Row>(sql, params),
  };
}
