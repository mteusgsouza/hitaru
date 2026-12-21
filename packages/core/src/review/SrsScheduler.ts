import type { Rating } from './Rating';
import type { SrsState } from './SrsState';

/**
 * Porta do algoritmo de repetição espaçada.
 * O core não sabe se é FSRS, SM-2 ou outro: o adaptador é injetado.
 */
export interface SrsScheduler {
  /** Próximo estado após responder com `rating`. */
  next(state: SrsState, rating: Rating, now: Date): SrsState;
  /** Próximo vencimento para cada botão (mostrado como "1 dia", "4 dias"...). */
  preview(state: SrsState, now: Date): Record<Rating, Date>;
}
