/**
 * O que uma conta ainda não tinha enviado quando outra entrou no aparelho. Sobe quando a dona voltar.
 * `data` é a linha em JSON; null = apagada.
 */
export const syncShelfSchema = `
CREATE TABLE sync_shelf (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  table_name TEXT NOT NULL,
  row_id TEXT NOT NULL,
  changed_at INTEGER NOT NULL,
  data TEXT
);
CREATE INDEX sync_shelf_by_account ON sync_shelf (account_id, seq);
`;
