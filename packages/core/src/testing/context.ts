import type { DeckPackage } from '../catalog/CatalogGateway';
import { FakeHandwriting, FakeSpeechRecognizer, FakeVoice } from './fakeExercises';
import { FakeDictionary, FakeOnlineDictionary, FakeSentenceCorrector } from './fakeImmersion';
import {
  FakeCatalog, FakeReminderScheduler, FakeReportPrinter, FakeScheduler, FixedClock, InMemoryReminderSettingsRepository,
  InMemoryStudySettingsRepository, SequentialIds,
} from './fakes';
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
import { InMemoryAnkiLinkRepository } from './inMemoryAnki';
import { FakeAnkiClient, FakeAnkiCodec, FakeFiles } from './fakeAnki';
import { InMemoryMockExamRepository } from './inMemoryExams';
import { InMemoryGoalRepository, InMemoryLearnerProfileRepository } from './inMemoryProfile';
import { InMemoryUnitOfWork } from './inMemoryUnitOfWork';
import { FakeCloud } from './fakeCloud';
import { InMemorySyncStore } from './inMemorySyncStore';

/** Todas as dependências dos casos de uso, prontas para teste. */
export function makeTestContext(catalogPackages: DeckPackage[] = []) {
  const stored = {
    decks: new InMemoryDeckRepository(),
    notes: new InMemoryNoteRepository(),
    cards: new InMemoryCardRepository(),
    reviewLogs: new InMemoryReviewLogRepository(),
    immersion: new InMemoryImmersionRepository(),
    phrases: new InMemoryPhraseRepository(),
    settings: new InMemoryImmersionSettingsRepository(),
    goals: new InMemoryGoalRepository(),
    learner: new InMemoryLearnerProfileRepository(),
    anki: new InMemoryAnkiLinkRepository(),
  };
  return {
    ...stored,
    unitOfWork: new InMemoryUnitOfWork(stored),
    plans: new InMemoryTrainingPlanRepository(),
    challenges: new InMemoryChallengeRepository(),
    exams: new InMemoryMockExamRepository(),
    studySettings: new InMemoryStudySettingsRepository(),
    dictionary: new FakeDictionary(),
    onlineDictionary: new FakeOnlineDictionary(),
    corrector: new FakeSentenceCorrector(),
    handwriting: new FakeHandwriting(),
    speech: new FakeSpeechRecognizer(),
    voice: new FakeVoice(),
    reminders: new FakeReminderScheduler(),
    reminderSettings: new InMemoryReminderSettingsRepository(),
    catalog: new FakeCatalog(catalogPackages),
    ankiCodec: new FakeAnkiCodec(),
    ankiClient: new FakeAnkiClient(),
    files: new FakeFiles(),
    printer: new FakeReportPrinter(),
    cloud: new FakeCloud().device(),
    guestAccess: true,
    syncStore: new InMemorySyncStore(),
    scheduler: new FakeScheduler(),
    clock: new FixedClock(new Date(2026, 11, 20, 10, 0)),
    ids: new SequentialIds(),
  };
}

export type TestContext = ReturnType<typeof makeTestContext>;
