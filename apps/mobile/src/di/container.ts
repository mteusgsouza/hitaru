import {
  AddCatalogDeck,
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
  ScheduleTrainingReminders,
  SearchCatalog,
  SetNewCardScope,
  systemClock,
  type CardRepository,
  type CatalogGateway,
  type ChallengeRepository,
  type Dictionary,
  type ImmersionRepository,
  type ImmersionSettingsRepository,
  type PhraseRepository,
  type SentenceCorrector,
  type Clock,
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
  dictionary: Dictionary;
  corrector: SentenceCorrector;
  catalog: CatalogGateway;
  reminders: ReminderScheduler;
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
    getWeeklyChallenge,
    submitChallengeSentence: new SubmitChallengeSentence({ ...deps, challenge: getWeeklyChallenge }),
    addCatalogDeck: new AddCatalogDeck(deps),
    forkDeck: new ForkDeck(deps),
    getStudyQueue: new GetStudyQueue(deps),
    getStudySession: new GetStudySession(deps),
    answerCard: new AnswerCard(deps),
    publishDeck: new PublishDeck(deps),
    scheduleTraining: new ScheduleTrainingReminders(deps),
    searchCatalog: new SearchCatalog(deps),
    setNewCardScope: new SetNewCardScope(deps),
    getDeckOverviews: overviews,
    getDeckDetail: new GetDeckDetail({ ...deps, overviews }),
    getTodaySummary: new GetTodaySummary({ ...deps, overviews }),
    getAgenda: new GetAgenda(deps),
    scheduler: adapters.scheduler,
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

export type Services = ReturnType<typeof createServices>;
