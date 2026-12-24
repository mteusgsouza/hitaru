import type { UnitOfWork } from '@hitaru/core';
import type { SqlDatabase } from './database';
import { migrate } from './migrate';
import { SqliteAnkiLinkRepository } from './repositories/SqliteAnkiLinkRepository';
import { SqliteCardRepository } from './repositories/SqliteCardRepository';
import { SqliteChallengeRepository } from './repositories/SqliteChallengeRepository';
import { SqliteGoalRepository } from './repositories/SqliteGoalRepository';
import { SqliteMockExamRepository } from './repositories/SqliteMockExamRepository';
import { SqliteLearnerProfileRepository } from './repositories/SqliteLearnerProfileRepository';
import { SqliteImmersionRepository } from './repositories/SqliteImmersionRepository';
import { SqliteImmersionSettingsRepository } from './repositories/SqliteImmersionSettingsRepository';
import { SqlitePhraseRepository } from './repositories/SqlitePhraseRepository';
import { SqliteDeckRepository } from './repositories/SqliteDeckRepository';
import { SqliteNoteRepository } from './repositories/SqliteNoteRepository';
import { SqliteReminderSettingsRepository } from './repositories/SqliteReminderSettingsRepository';
import { SqliteReviewLogRepository } from './repositories/SqliteReviewLogRepository';
import { SqliteStudySettingsRepository } from './repositories/SqliteStudySettingsRepository';
import { SqliteTrainingPlanRepository } from './repositories/SqliteTrainingPlanRepository';
import { serialize } from './serializedDatabase';
import { SqliteSyncStore } from './SqliteSyncStore';

/** Os repositórios que também participam da unidade de trabalho. */
const transactional = (db: SqlDatabase) => ({
  decks: new SqliteDeckRepository(db),
  notes: new SqliteNoteRepository(db),
  cards: new SqliteCardRepository(db),
  reviewLogs: new SqliteReviewLogRepository(db),
  immersion: new SqliteImmersionRepository(db),
  phrases: new SqlitePhraseRepository(db),
  settings: new SqliteImmersionSettingsRepository(db),
  goals: new SqliteGoalRepository(db),
  learner: new SqliteLearnerProfileRepository(db),
  anki: new SqliteAnkiLinkRepository(db),
});

/** Atualiza o schema e devolve todos os repositórios sobre o banco. */
export async function createSqliteRepositories(connection: SqlDatabase) {
  await migrate(connection);
  const db = serialize(connection);
  const unitOfWork: UnitOfWork = {
    run: (work) => db.transaction((tx) => work(transactional(tx))),
  };
  return {
    ...transactional(db),
    unitOfWork,
    plans: new SqliteTrainingPlanRepository(db),
    reminderSettings: new SqliteReminderSettingsRepository(db),
    challenges: new SqliteChallengeRepository(db),
    exams: new SqliteMockExamRepository(db),
    studySettings: new SqliteStudySettingsRepository(db),
    syncStore: new SqliteSyncStore(db),
  };
}
