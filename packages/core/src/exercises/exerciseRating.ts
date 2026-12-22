import type { Rating } from '../review/Rating';
import type { SrsPhase } from '../review/SrsState';

/** Montar frases: só o acerto de primeira conta como lembrado. */
export const buildingRating = (mistakes: number): Rating => (mistakes === 0 ? 'good' : 'again');

/** Escrita: erro volta logo; com o guia ligado foi mais cópia que memória (normal num card novo). */
export function writingRating(mistakes: number, guided: boolean, phase: SrsPhase): Rating {
  if (mistakes > 0) return 'again';
  return guided && phase !== 'new' ? 'hard' : 'good';
}
