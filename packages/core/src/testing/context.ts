import type { DeckPackage } from '../catalog/CatalogGateway';
import { FakeCatalog, FakeReminderScheduler, FakeScheduler, FixedClock, SequentialIds } from './fakes';
import {
  InMemoryCardRepository,
  InMemoryDeckRepository,
  InMemoryNoteRepository,
  InMemoryReviewLogRepository,
  InMemoryTrainingPlanRepository,
} from './inMemoryRepositories';

/** Todas as dependências dos casos de uso, prontas para teste. */
export function makeTestContext(catalogPackages: DeckPackage[] = []) {
  return {
    decks: new InMemoryDeckRepository(),
    notes: new InMemoryNoteRepository(),
    cards: new InMemoryCardRepository(),
    reviewLogs: new InMemoryReviewLogRepository(),
    plans: new InMemoryTrainingPlanRepository(),
    reminders: new FakeReminderScheduler(),
    catalog: new FakeCatalog(catalogPackages),
    scheduler: new FakeScheduler(),
    clock: new FixedClock(new Date(2026, 11, 20, 10, 0)),
    ids: new SequentialIds(),
  };
}

export type TestContext = ReturnType<typeof makeTestContext>;
