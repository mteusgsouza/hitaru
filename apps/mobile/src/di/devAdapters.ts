import {
  FakeCatalog,
  FakeReminderScheduler,
  InMemoryCardRepository,
  InMemoryDeckRepository,
  InMemoryNoteRepository,
  InMemoryReviewLogRepository,
  InMemoryTrainingPlanRepository,
} from '@hitaru/core/testing';
import { FsrsScheduler } from '@hitaru/srs-fsrs';
import { randomUUID } from 'expo-crypto';
import { seedCatalog } from './seed/catalog';
import type { Adapters } from './container';

/**
 * Adaptadores provisórios em memória, enquanto os pacotes de SQLite,
 * catálogo remoto e notificações não existem. Trocar aqui não afeta telas nem domínio.
 */
export async function createDevAdapters(): Promise<Adapters> {
  return {
    decks: new InMemoryDeckRepository(),
    notes: new InMemoryNoteRepository(),
    cards: new InMemoryCardRepository(),
    reviewLogs: new InMemoryReviewLogRepository(),
    plans: new InMemoryTrainingPlanRepository(),
    catalog: new FakeCatalog(seedCatalog()),
    reminders: new FakeReminderScheduler(),
    scheduler: await FsrsScheduler.create(),
    ids: { next: randomUUID },
  };
}
