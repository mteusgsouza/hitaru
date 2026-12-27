import type { Rating } from '../review/Rating';
import type { SrsPhase } from '../review/SrsState';
import type { RelationGrade } from './relatedWords';

/** Montar frases: só o acerto de primeira conta como lembrado. */
export const buildingRating = (mistakes: number): Rating => (mistakes === 0 ? 'good' : 'again');

/** Escrita: erro volta logo; com o guia ligado foi mais cópia que memória (normal num card novo). */
export function writingRating(mistakes: number, guided: boolean, phase: SrsPhase): Rating {
  if (mistakes > 0) return 'again';
  return guided && phase !== 'new' ? 'hard' : 'good';
}

/** Relacionar: escolher uma palavra errada é esquecer; só deixar uma de fora é lembrar com esforço. */
export function relationRating({ correct, mistaken }: RelationGrade): Rating {
  if (correct) return 'good';
  return mistaken.length > 0 ? 'again' : 'hard';
}
