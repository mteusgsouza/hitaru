import type { Point } from './geometry';
import { strokeMatches } from './matchStroke';

/** Por que o traço não vale: sentido contrário, fora de ordem, forma errada ou sobrando. */
export type StrokeProblem = 'reversed' | 'order' | 'shape' | 'extra';

export interface WritingGrade {
  /** Quantos traços, desde o primeiro, estão certos. */
  correct: number;
  total: number;
  /** Primeiro erro; null = tudo certo até aqui. */
  mistake: { index: number; problem: StrokeProblem } | null;
  complete: boolean;
}

function problemOf(stroke: readonly Point[], index: number, reference: readonly Point[][]): StrokeProblem {
  const expected = reference[index];
  if (!expected) return 'extra';
  // Fora de ordem antes de invertido: em kanji simétricos os dois podem casar.
  if (reference.some((other, i) => i > index && strokeMatches(stroke, other))) return 'order';
  return strokeMatches([...stroke].reverse(), expected) ? 'reversed' : 'shape';
}

/** Confere os traços na ordem. Um desenho incompleto sem erros é válido, só não está completo. */
export function gradeWriting(drawn: readonly Point[][], reference: readonly Point[][]): WritingGrade {
  const total = reference.length;
  const wrong = drawn.findIndex((stroke, i) => {
    const expected = reference[i];
    return !expected || !strokeMatches(stroke, expected);
  });
  if (wrong < 0) return { correct: drawn.length, total, mistake: null, complete: drawn.length === total };
  const problem = problemOf(drawn[wrong]!, wrong, reference);
  return { correct: wrong, total, mistake: { index: wrong, problem }, complete: false };
}
