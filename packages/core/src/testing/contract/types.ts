import type { CardRepository, NoteRepository } from '../../cards/CardRepository';
import type { DeckRepository } from '../../decks/DeckRepository';
import type { ReviewLogRepository } from '../../review/ReviewLog';
import type { TrainingPlanRepository } from '../../training/ReminderScheduler';

export interface Repositories {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  plans: TrainingPlanRepository;
}

/** Cria repositórios vazios; é chamada uma vez por teste. */
export type MakeRepositories = () => Promise<Repositories>;
