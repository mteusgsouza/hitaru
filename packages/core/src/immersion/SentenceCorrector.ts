import type { LearnerLevel } from './settings';

export interface Correction {
  /** A frase sugerida; igual à original quando não há ajuste. */
  corrected: string;
  explanation: string | null;
}

/** Porta de correção de frases (o adaptador real fica para depois). */
export interface SentenceCorrector {
  correct(sentence: string, level: LearnerLevel): Promise<Correction>;
}
