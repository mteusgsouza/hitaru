import type { DeckPackage } from '../catalog/CatalogGateway';
import { FakeDictionary, FakeSentenceCorrector } from './fakeImmersion';
import { FakeCatalog, FakeReminderScheduler, FakeScheduler, FixedClock, SequentialIds } from './fakes';
import {
  InMemoryCardRepository,
  InMemoryDeckRepository,
  InMemoryNoteRepository,
  InMemoryReviewLogRepository,
  InMemoryTrainingPlanRepository,
} from './inMemoryRepositories';
import {
  InMemoryChallengeRepository,
  InMemoryImmersionRepository,
  InMemoryImmersionSettingsRepository,
  InMemoryPhraseRepository,
} from './inMemoryImmersion';
import { InMemoryGoalRepository, InMemoryLearnerProfileRepository } from './inMemoryProfile';
import { InMemoryUnitOfWork } from './inMemoryUnitOfWork';

/** Todas as dependências dos casos de uso, prontas para teste. */
export function makeTestContext(catalogPackages: DeckPackage[] = []) {
  const stored = {
    decks: new InMemoryDeckRepository(),
    notes: new InMemoryNoteRepository(),
    cards: new InMemoryCardRepository(),
    reviewLogs: new InMemoryReviewLogRepository(),
    phrases: new InMemoryPhraseRepository(),
    settings: new InMemoryImmersionSettingsRepository(),
    goals: new InMemoryGoalRepository(),
    learner: new InMemoryLearnerProfileRepository(),
  };
  return {
    ...stored,
    unitOfWork: new InMemoryUnitOfWork(stored),
    plans: new InMemoryTrainingPlanRepository(),
    immersion: new InMemoryImmersionRepository(),
    challenges: new InMemoryChallengeRepository(),
    dictionary: new FakeDictionary(),
    corrector: new FakeSentenceCorrector(),
    reminders: new FakeReminderScheduler(),
    catalog: new FakeCatalog(catalogPackages),
    scheduler: new FakeScheduler(),
    clock: new FixedClock(new Date(2026, 11, 20, 10, 0)),
    ids: new SequentialIds(),
  };
}

export type TestContext = ReturnType<typeof makeTestContext>;
