import type { CardId, DeckId } from '../shared/ids';
import type { Rating } from './Rating';
import type { SrsPhase } from './SrsState';

/** Histórico de cada resposta: base para estatísticas e para sincronizar com o Anki (revlog). */
export interface ReviewLog {
  cardId: CardId;
  deckId: DeckId;
  rating: Rating;
  /** Fase do card antes da resposta ('new' = primeira vez que foi estudado). */
  phaseBefore: SrsPhase;
  reviewedAt: Date;
  durationMs: number;
}

export interface ReviewLogRepository {
  append(log: ReviewLog): Promise<void>;
  /** Quantos cards novos foram apresentados desde `since` (para respeitar o limite diário). */
  countNewIntroduced(deckIds: DeckId[], since: Date): Promise<number>;
}
