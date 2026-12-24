import type { Card, CardTemplate } from '../cards/Card';
import type { CardRepository } from '../cards/CardRepository';
import { DEFAULT_LIMITS, type DeckLimits } from '../decks/Deck';
import type { ReviewLogRepository } from '../review/ReviewLog';
import { DEFAULT_STUDY_SETTINGS, type StudySettings } from '../review/studySettings';
import { startOfDay, type Clock } from '../shared/clock';
import type { DeckId } from '../shared/ids';

export interface GetStudyQueueDeps {
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  clock: Clock;
}

export type DailyLimits = DeckLimits & StudySettings;

const DEFAULT_DAILY_LIMITS: DailyLimits = { ...DEFAULT_LIMITS, ...DEFAULT_STUDY_SETTINGS };

export interface StudyQueue {
  reviews: Card[];
  newCards: Card[];
}

/** Monta a sessão de estudo: revisões vencidas primeiro, depois novos dentro do limite diário. */
export class GetStudyQueue {
  constructor(private readonly deps: GetStudyQueueDeps) {}

  async execute(deckIds: DeckId[], limits: DailyLimits = DEFAULT_DAILY_LIMITS, template?: CardTemplate): Promise<StudyQueue> {
    const now = this.deps.clock.now();
    const introducedToday = await this.deps.reviewLogs.countNewIntroduced(
      deckIds,
      startOfDay(now),
      limits.newScope === 'mode' ? template : undefined,
    );
    const newBudget = Math.max(0, limits.newPerDay - introducedToday);

    const [reviews, newCards] = await Promise.all([
      this.deps.cards.findDue(deckIds, now, limits.reviewsPerDay, template),
      newBudget > 0 ? this.deps.cards.findNew(deckIds, newBudget, template) : Promise.resolve([]),
    ]);
    return { reviews, newCards };
  }
}
