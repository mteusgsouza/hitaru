/** Tabelas `device_*` são deste aparelho: não vão para a conta (veja `syncedTables.ts`). */
export const remindersSchema = `
CREATE TABLE device_reminders (
  id TEXT PRIMARY KEY,
  streak INTEGER NOT NULL,
  challenge INTEGER NOT NULL
);
`;
