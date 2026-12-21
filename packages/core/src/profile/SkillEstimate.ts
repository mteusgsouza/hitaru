import { JLPT_LEVELS, type JlptLevel } from './Goal';

export type SkillArea = 'vocabulary' | 'kanji' | 'grammar' | 'reading' | 'listening' | 'speaking';

/** Áreas com alguma fonte de dados: fala ainda não tem exercício. */
export type MeasuredArea = Exclude<SkillArea, 'speaking'>;

export type SkillCounts = Record<MeasuredArea, number>;

/**
 * Quanto cada nível pede, acumulado. São referências aproximadas (o JLPT não publica
 * listas): itens dominados para as três primeiras, horas de imersão para as outras.
 */
export const SKILL_REFERENCE: Record<MeasuredArea, Record<JlptLevel, number>> = {
  vocabulary: { N5: 800, N4: 1500, N3: 3750, N2: 6000, N1: 10000 },
  kanji: { N5: 100, N4: 300, N3: 650, N2: 1000, N1: 2000 },
  grammar: { N5: 80, N4: 170, N3: 350, N2: 550, N1: 750 },
  reading: { N5: 20, N4: 60, N3: 150, N2: 300, N1: 600 },
  listening: { N5: 20, N4: 60, N3: 150, N2: 300, N1: 600 },
};

/** A prontidão JLPT é a média destas três; leitura e audição só aparecem no perfil. */
export const READINESS_AREAS = ['vocabulary', 'kanji', 'grammar'] as const;

export interface SkillEstimate {
  area: SkillArea;
  /** Itens dominados ou horas; null = sem dados. */
  value: number | null;
  /** Maior nível já alcançado; null = abaixo do N5. */
  level: JlptLevel | null;
  next: JlptLevel | null;
  /** 0 a 1 rumo ao próximo nível. */
  progress: number;
}

const lastReached = (reached: (level: JlptLevel) => boolean) => [...JLPT_LEVELS].reverse().find(reached) ?? null;

export const levelAfter = (level: JlptLevel | null): JlptLevel | null =>
  JLPT_LEVELS[level ? JLPT_LEVELS.indexOf(level) + 1 : 0] ?? null;

export function estimateSkill(area: SkillArea, value: number | null): SkillEstimate {
  if (area === 'speaking' || value === null) {
    return { area, value: null, level: null, next: 'N5', progress: 0 };
  }
  const reference = SKILL_REFERENCE[area];
  const level = lastReached((l) => value >= reference[l]);
  const next = levelAfter(level);
  return { area, value, level, next, progress: next ? value / reference[next] : 1 };
}

export function readinessFor(level: JlptLevel, counts: SkillCounts): number {
  const shares = READINESS_AREAS.map((area) => Math.min(1, counts[area] / SKILL_REFERENCE[area][level]));
  return shares.reduce((sum, share) => sum + share, 0) / shares.length;
}

/** Nível geral: o maior com as três áreas completas. */
export const overallLevel = (counts: SkillCounts): JlptLevel | null =>
  lastReached((level) => readinessFor(level, counts) >= 1);
