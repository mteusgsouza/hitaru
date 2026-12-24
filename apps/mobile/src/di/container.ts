import {
  AddCatalogDeck,
  AddStudyMode,
  GetJlptDashboard,
  StartMockExam,
  SubmitMockExam,
  AnswerCard,
  CapturePhrase,
  CreateDeckFromEntry,
  GetEntryDetail,
  GetWeeklyChallenge,
  GetWeeklyImmersion,
  LogImmersion,
  SetImmersionSettings,
  SubmitChallengeSentence,
  ForkDeck,
  GetAgenda,
  GetDeckDetail,
  GetDeckOverviews,
  GetStudyQueue,
  GetStudySession,
  GetTodaySummary,
  PublishDeck,
  UnpublishDeck,
  GetPublishPreview,
  ReportDeck,
  ScheduleTrainingReminders,
  SearchCatalog,
  SetNewCardScope,
  CompleteOnboarding,
  EstimateJlptReadiness,
  GetEvolution,
  GetLearnerProfile,
  GetProfileSummary,
  SetGoals,
  PreviewAnkiImport,
  ImportAnkiPackage,
  ExportAnkiDeck,
  SyncAnkiDeck,
  SyncProgress,
  SignIn,
  SignOut,
  SignUp,
  GetAccountStatus,
  systemClock,
  type Cloud,
  type SyncStore,
  type AnkiClient,
  type AnkiLinkRepository,
  type AnkiPackageCodec,
  type FileExchange,
  type CardRepository,
  type CatalogGateway,
  type ChallengeRepository,
  type Dictionary,
  type ImmersionRepository,
  type ImmersionSettingsRepository,
  type PhraseRepository,
  type SentenceCorrector,
  type Clock,
  type HandwritingLibrary,
  type MockExamRepository,
  type SpeechRecognizer,
  type GoalRepository,
  type LearnerProfileRepository,
  type DeckRepository,
  type IdGenerator,
  type NoteRepository,
  type ReminderScheduler,
  type ReviewLogRepository,
  type SrsScheduler,
  type TrainingPlanRepository,
  type UnitOfWork,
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
  handwriting: HandwritingLibrary;
  speech: SpeechRecognizer;
  dictionary: Dictionary;
  corrector: SentenceCorrector;
  catalog: CatalogGateway;
  reminders: ReminderScheduler;
  anki: AnkiLinkRepository;
  ankiCodec: AnkiPackageCodec;
  /** null = não há Anki para sincronizar neste aparelho. */
  ankiClient: AnkiClient | null;
  files: FileExchange;
  /** null = build sem servidor: o app funciona sem contas. */
  cloud: Cloud | null;
  syncStore: SyncStore;
  scheduler: SrsScheduler;
  ids: IdGenerator;
  unitOfWork: UnitOfWork;
}

/**
 * Composition root: o ÚNICO lugar que conhece todas as implementações.
 * Telas pedem casos de uso via useServices(), nunca instanciam repositórios.
 */
export function createServices(adapters: Adapters, clock: Clock = systemClock) {
  const deps = { ...adapters, clock };
  const overviews = new GetDeckOverviews(deps);
  const getWeeklyChallenge = new GetWeeklyChallenge(deps);
  return {
    ...immersionServices(deps),
    ...profileServices(deps),
    ...jlptServices(deps, overviews),
    ...ankiServices(deps),
    ...accountServices(deps),
    ...communityServices(deps),
    getWeeklyChallenge,
    submitChallengeSentence: new SubmitChallengeSentence({ ...deps, challenge: getWeeklyChallenge }),
    addCatalogDeck: new AddCatalogDeck(deps),
    addStudyMode: new AddStudyMode(deps),
    forkDeck: new ForkDeck(deps),
    getStudyQueue: new GetStudyQueue(deps),
    getStudySession: new GetStudySession(deps),
    answerCard: new AnswerCard(deps),
    scheduleTraining: new ScheduleTrainingReminders(deps),
    searchCatalog: new SearchCatalog(deps),
    setNewCardScope: new SetNewCardScope(deps),
    getDeckOverviews: overviews,
    getDeckDetail: new GetDeckDetail({ ...deps, overviews }),
    getTodaySummary: new GetTodaySummary({ ...deps, overviews }),
    getAgenda: new GetAgenda(deps),
    scheduler: adapters.scheduler,
    handwriting: adapters.handwriting,
    speech: adapters.speech,
    ids: adapters.ids,
    clock,
  };
}

function immersionServices(deps: Adapters & { clock: Clock }) {
  return {
    logImmersion: new LogImmersion(deps),
    capturePhrase: new CapturePhrase(deps),
    createDeckFromEntry: new CreateDeckFromEntry(deps),
    getEntryDetail: new GetEntryDetail(deps),
    getWeeklyImmersion: new GetWeeklyImmersion(deps),
    setImmersionSettings: new SetImmersionSettings(deps),
  };
}

function profileServices(deps: Adapters & { clock: Clock }) {
  const estimate = new EstimateJlptReadiness(deps);
  const weekly = new GetWeeklyImmersion(deps);
  return {
    completeOnboarding: new CompleteOnboarding(deps),
    getLearnerProfile: new GetLearnerProfile(deps),
    getProfileSummary: new GetProfileSummary({ ...deps, estimate, weekly }),
    getEvolution: new GetEvolution(deps),
    setGoals: new SetGoals(deps),
  };
}

function jlptServices(deps: Adapters & { clock: Clock }, overviews: GetDeckOverviews) {
  const estimate = new EstimateJlptReadiness(deps);
  return {
    getJlptDashboard: new GetJlptDashboard({ ...deps, estimate, overviews }),
    startMockExam: new StartMockExam(deps),
    submitMockExam: new SubmitMockExam(deps),
  };
}

function ankiServices(deps: Adapters & { clock: Clock }) {
  return {
    previewAnkiImport: new PreviewAnkiImport(deps),
    importAnkiPackage: new ImportAnkiPackage(deps),
    exportAnkiDeck: new ExportAnkiDeck(deps),
    syncAnkiDeck: new SyncAnkiDeck(deps),
    /** Com qual Anki este aparelho sincroniza. */
    ankiApp: deps.ankiClient?.app ?? null,
    files: deps.files,
  };
}

function communityServices(deps: Adapters & { clock: Clock }) {
  return {
    getPublishPreview: new GetPublishPreview(deps),
    publishDeck: new PublishDeck(deps),
    unpublishDeck: new UnpublishDeck(deps),
    reportDeck: new ReportDeck(deps),
  };
}

function accountServices(deps: Adapters & { clock: Clock }) {
  const syncProgress = new SyncProgress(deps);
  const accountDeps = { ...deps, syncProgress };
  return {
    syncProgress,
    signIn: new SignIn(accountDeps),
    signUp: new SignUp(accountDeps),
    signOut: new SignOut(accountDeps),
    getAccountStatus: new GetAccountStatus(deps),
    hasAccounts: deps.cloud !== null,
  };
}

export type Services = ReturnType<typeof createServices>;
