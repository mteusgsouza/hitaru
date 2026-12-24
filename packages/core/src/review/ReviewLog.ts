import type { CardId, DeckId } from '../shared/ids';
import type { CardTemplate } from '../cards/Card';
import type { Rating } from './Rating';
import type { SrsPhase } from './SrsState';

/** Histórico de cada resposta: base para estatísticas e para sincronizar com o Anki (revlog). */
export interface ReviewLog {
  cardId: CardId;
  deckId: DeckId;
  rating: Rating;
  /** Modo de estudo da resposta: métricas nunca se misturam entre modos. */
  template: CardTemplate;
  /** Fase do card antes da resposta ('new' = primeira vez que foi estudado). */
  phaseBefore: SrsPhase;
  reviewedAt: Date;
  durationMs: number;
  /** Intervalo dado pela resposta. Ausente nas respostas de antes da integração com o Anki. */
  intervalMs?: number;
}

/** Um instante em que se estudou num modo. */
export interface StudyMoment {
  template: CardTemplate;
  at: Date;
}

export interface ReviewLogRepository {
  append(log: ReviewLog): Promise<void>;
  appendMany(logs: ReviewLog[]): Promise<void>;
  /** Todo o histórico do deck. */
  findByDeck(deckId: DeckId): Promise<ReviewLog[]>;
  /** Respostas a partir de `since` e, se dado, antes de `until`. */
  listSince(since: Date, until?: Date): Promise<ReviewLog[]>;
  /** Todo o histórico destes cards. */
  findByCards(cardIds: CardId[]): Promise<ReviewLog[]>;
  /**
   * Quando se estudou, em todo o histórico, sem trazer cada resposta: a primeira de cada quarto de
   * hora em cada modo. Basta para saber os dias com estudo em qualquer fuso.
   */
  studyMoments(): Promise<StudyMoment[]>;
  /** Quantos cards novos foram apresentados desde `since` (para respeitar o limite diário). Com `template`, só os daquele modo. */
  countNewIntroduced(deckIds: DeckId[], since: Date, template?: CardTemplate): Promise<number>;
}
