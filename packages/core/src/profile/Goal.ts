export const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;
export type JlptLevel = (typeof JLPT_LEVELS)[number];

export const INTERESTS = ['anime', 'travel', 'work', 'talk'] as const;
export type Interest = (typeof INTERESTS)[number];

/**
 * Objetivo do usuário. A meta semanal de minutos de imersão não entra aqui:
 * ela já vive nas preferências do diário (`ImmersionSettings`).
 */
export type Goal =
  | { kind: 'jlpt'; level: JlptLevel; targetDate: Date | null }
  | { kind: 'writtenKanji'; target: number }
  | { kind: 'interest'; interest: Interest };

export const DEFAULT_WRITTEN_KANJI = 300;

/** Identidade do objetivo: só há um por tipo (e um por interesse). */
export const goalKey = (goal: Goal): string =>
  goal.kind === 'interest' ? `interest:${goal.interest}` : goal.kind;
