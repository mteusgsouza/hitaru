import type { SqlDatabase } from '@hitaru/db';

/** Uma coleção do Anki aberta em memória. */
export interface SqliteFile extends SqlDatabase {
  serialize(): Promise<Uint8Array>;
  close(): Promise<void>;
}

/** Abre um arquivo SQLite a partir dos bytes; sem eles, cria um vazio. */
export type OpenSqlite = (bytes?: Uint8Array) => Promise<SqliteFile>;
