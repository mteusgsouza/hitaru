import {
  AddCatalogDeck,
  AnswerCard,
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
  type Clock,
  type DeckRepository,
  type IdGenerator,
  type NoteRepository,
  type ReminderScheduler,
  type ReviewLogRepository,
  type SrsScheduler,
  type TrainingPlanRepository,
} from '@hitaru/core';

/** Implementações concretas (adaptadores) que o app injeta no domínio. */
export interface Adapters {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  plans: TrainingPlanRepository;
  catalog: CatalogGateway;
  reminders: ReminderScheduler;
  scheduler: SrsScheduler;
  ids: IdGenerator;
}

/**
 * Composition root: o ÚNICO lugar que conhece todas as implementações.
 * Telas pedem casos de uso via useServices(), nunca instanciam repositórios.
 */
export function createServices(adapters: Adapters, clock: Clock = systemClock) {
  const deps = { ...adapters, clock };
  const overviews = new GetDeckOverviews(deps);
  return {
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

export type Services = ReturnType<typeof createServices>;
