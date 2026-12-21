import type { SqlDatabase, SqlValue } from './database';

/**
 * Insere ou atualiza várias linhas num único comando (atômico, sem transação explícita).
 * Atualizar mantém o rowid, e com ele a ordem de criação.
 */
export async function upsert<Row extends object>(db: SqlDatabase, table: string, rows: Row[]): Promise<void> {
  const [first] = rows;
  if (!first) return;

  const columns = Object.keys(first);
  const values = columns.map((c) => `json_extract(value, '$.${c}')`);
  const updates = columns.filter((c) => c !== 'id').map((c) => `${c} = excluded.${c}`);

  await db.run(
    `INSERT INTO ${table} (${columns.join(', ')})
     SELECT ${values.join(', ')} FROM json_each(?) WHERE true
     ON CONFLICT (id) DO UPDATE SET ${updates.join(', ')}`,
    [JSON.stringify(rows)],
  );
}

/** Condição `coluna IN (lista)` com um único parâmetro, válida também para lista vazia. */
export const inList = (column: string) => `${column} IN (SELECT value FROM json_each(?))`;

export const listParam = (values: readonly string[]): SqlValue => JSON.stringify(values);
