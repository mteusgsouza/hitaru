import type { SqlDatabase } from './database';
import { MIGRATIONS } from './migrations';

/** Aplica as migrações pendentes, cada uma numa transação, e registra a versão em `user_version`. */
export async function migrate(db: SqlDatabase, migrations: readonly string[] = MIGRATIONS): Promise<void> {
  const [row] = await db.all<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  for (const [index, sql] of migrations.entries()) {
    const version = index + 1;
    if (version <= current) continue;
    try {
      await db.exec(`BEGIN;\n${sql}\n;PRAGMA user_version = ${version};\nCOMMIT;`);
    } catch (error) {
      await db.exec('ROLLBACK');
      throw error;
    }
  }
}
