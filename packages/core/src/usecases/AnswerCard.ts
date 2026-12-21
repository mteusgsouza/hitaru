import type { Card } from '../cards/Card';
import type { CardRepository } from '../cards/CardRepository';
import type { Rating } from '../review/Rating';
import type { ReviewLogRepository } from '../review/ReviewLog';
import type { SrsScheduler } from '../review/SrsScheduler';
import type { Clock } from '../shared/clock';
import { NotFoundError } from '../shared/errors';
import type { CardId } from '../shared/ids';

export interface AnswerCardDeps {
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  scheduler: SrsScheduler;
  clock: Clock;
}

export interface AnswerCardInput {
  cardId: CardId;
  rating: Rating;
  durationMs: number;
}

/** Registra a resposta, reagenda o card e grava o histórico. */
export class AnswerCard {
  constructor(private readonly deps: AnswerCardDeps) {}

  async execute({ cardId, rating, durationMs }: AnswerCardInput): Promise<Card> {
    const card = await this.deps.cards.findById(cardId);
    if (!card) throw new NotFoundError('Card', cardId);

    const now = this.deps.clock.now();
    const updated: Card = { ...card, srs: this.deps.scheduler.next(card.srs, rating, now) };

    await this.deps.cards.saveMany([updated]);
    await this.deps.reviewLogs.append({
      cardId,
      deckId: card.deckId,
      rating,
      template: card.template,
      phaseBefore: card.srs.phase,
      reviewedAt: now,
      durationMs,
    });
    return updated;
  }
}
