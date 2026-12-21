export type SqlValue = string | number | null;

/**
 * O mínimo de SQLite que os repositórios usam. No app é o expo-sqlite (`./expo`);
 * nos testes, o `node:sqlite`.
 */
export interface SqlDatabase {
  /** Um ou mais comandos sem parâmetros (schema, PRAGMA, transações). */
  exec(sql: string): Promise<void>;
  run(sql: string, params: SqlValue[]): Promise<void>;
  all<Row>(sql: string, params?: SqlValue[]): Promise<Row[]>;
}
