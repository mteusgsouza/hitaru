export type SrsPhase = 'new' | 'learning' | 'review' | 'relearning';

/**
 * Estado de repetição espaçada de um card, independente do algoritmo.
 * Os campos seguem o FSRS (o mesmo do Anki), o que mantém a exportação compatível.
 */
export interface SrsState {
  phase: SrsPhase;
  due: Date;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep: number;
  lastReview: Date | null;
}

export function newSrsState(now: Date): SrsState {
  return {
    phase: 'new',
    due: now,
    stability: 0,
    difficulty: 0,
    reps: 0,
    lapses: 0,
    scheduledDays: 0,
    learningStep: 0,
    lastReview: null,
  };
}
