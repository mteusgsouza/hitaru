import {
  AddCatalogDeck,
  AnswerCard,
  ForkDeck,
  GetStudyQueue,
  PublishDeck,
  ScheduleTrainingReminders,
  systemClock,
  type CardRepository,
  type CatalogGateway,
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
export function createServices(adapters: Adapters) {
  const deps = { ...adapters, clock: systemClock };
  return {
    addCatalogDeck: new AddCatalogDeck(deps),
    forkDeck: new ForkDeck(deps),
    getStudyQueue: new GetStudyQueue(deps),
    answerCard: new AnswerCard(deps),
    publishDeck: new PublishDeck(deps),
    scheduleTraining: new ScheduleTrainingReminders(deps),
    scheduler: adapters.scheduler,
  };
}

export type Services = ReturnType<typeof createServices>;
