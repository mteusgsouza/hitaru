import type {
  Cloud,
  SyncStore,
  AnkiClient,
  AnkiLinkRepository,
  AnkiPackageCodec,
  FileExchange,
  CardRepository,
  CatalogGateway,
  ChallengeRepository,
  Dictionary,
  ImmersionRepository,
  ImmersionSettingsRepository,
  PhraseRepository,
  SentenceCorrector,
  HandwritingLibrary,
  MockExamRepository,
  OnlineDictionary,
  SpeechRecognizer,
  SpeechSynthesizer,
  GoalRepository,
  LearnerProfileRepository,
  DeckRepository,
  IdGenerator,
  NoteRepository,
  ReminderScheduler,
  ReminderSettingsRepository,
  ReportPrinter,
  ReviewLogRepository,
  SrsScheduler,
  StudySettingsRepository,
  TrainingPlanRepository,
  UnitOfWork,
} from '@hitaru/core';

/** Implementações concretas (adaptadores) que o app injeta no domínio. */
export interface Adapters {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  plans: TrainingPlanRepository;
  immersion: ImmersionRepository;
  phrases: PhraseRepository;
  challenges: ChallengeRepository;
  settings: ImmersionSettingsRepository;
  goals: GoalRepository;
  learner: LearnerProfileRepository;
  exams: MockExamRepository;
  studySettings: StudySettingsRepository;
  handwriting: HandwritingLibrary;
  speech: SpeechRecognizer;
  voice: SpeechSynthesizer;
  dictionary: Dictionary;
  /** Dicionário completo, pela internet. */
  onlineDictionary: OnlineDictionary;
  corrector: SentenceCorrector;
  catalog: CatalogGateway;
  reminders: ReminderScheduler;
  reminderSettings: ReminderSettingsRepository;
  anki: AnkiLinkRepository;
  ankiCodec: AnkiPackageCodec;
  /** null = não há Anki para sincronizar neste aparelho. */
  ankiClient: AnkiClient | null;
  files: FileExchange;
  /** Gera o PDF dos relatórios. */
  printer: ReportPrinter;
  /** null = build sem servidor: o app funciona sem contas. */
  cloud: Cloud | null;
  /** false = é preciso entrar numa conta para usar o app. true = só enquanto nenhuma entrou neste aparelho. */
  guestAccess: boolean;
  syncStore: SyncStore;
  scheduler: SrsScheduler;
  ids: IdGenerator;
  unitOfWork: UnitOfWork;
}
