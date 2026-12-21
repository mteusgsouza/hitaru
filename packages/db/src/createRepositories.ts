import type { SqlDatabase } from './database';
import { migrate } from './migrate';
import { SqliteCardRepository } from './repositories/SqliteCardRepository';
import { SqliteDeckRepository } from './repositories/SqliteDeckRepository';
import { SqliteNoteRepository } from './repositories/SqliteNoteRepository';
import { SqliteReviewLogRepository } from './repositories/SqliteReviewLogRepository';
import { SqliteTrainingPlanRepository } from './repositories/SqliteTrainingPlanRepository';

/** Atualiza o schema e devolve todos os repositórios sobre o banco. */
export async function createSqliteRepositories(db: SqlDatabase) {
  await migrate(db);
  return {
    decks: new SqliteDeckRepository(db),
    notes: new SqliteNoteRepository(db),
    cards: new SqliteCardRepository(db),
    reviewLogs: new SqliteReviewLogRepository(db),
    plans: new SqliteTrainingPlanRepository(db),
  };
}
