import type { Card } from '../cards/Card';
import type { Rating } from '../review/Rating';
import type { SrsScheduler } from '../review/SrsScheduler';
import type { Clock } from '../shared/clock';
import { NotFoundError } from '../shared/errors';
import type { CardId } from '../shared/ids';
import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';

export interface AnswerCardDeps {
  unitOfWork: UnitOfWork;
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

  execute(input: AnswerCardInput): Promise<Card> {
    return this.deps.unitOfWork.run((repositories) => this.answer(repositories, input));
  }

  private async answer(
    { cards, reviewLogs }: TransactionalRepositories,
    { cardId, rating, durationMs }: AnswerCardInput,
  ): Promise<Card> {
    const card = await cards.findById(cardId);
    if (!card) throw new NotFoundError('Card', cardId);

    const now = this.deps.clock.now();
    const updated: Card = { ...card, srs: this.deps.scheduler.next(card.srs, rating, now) };

    await cards.saveMany([updated]);
    await reviewLogs.append({
      cardId,
      deckId: card.deckId,
      rating,
      template: card.template,
      phaseBefore: card.srs.phase,
      reviewedAt: now,
      durationMs,
      intervalMs: updated.srs.due.getTime() - now.getTime(),
    });
    return updated;
  }
}
