import type { ImmersionKind } from './ImmersionEntry';
import type { LearnerLevel } from './settings';

export type ChallengeType = 'sentences' | 'extraCards';

export interface ChallengeSentence {
  text: string;
  writtenAt: Date;
}

/** Um dos desafios sorteados para uma semana (segunda a domingo). */
export interface WeeklyChallenge {
  /** Data da segunda-feira (AAAA-MM-DD). */
  week: string;
  /** Ordem no sorteio da semana, a partir de 0. */
  position: number;
  type: ChallengeType;
  /** O tipo de mídia consumido que inspirou o desafio; null = tema livre. */
  theme: ImmersionKind | null;
  /** Qual dos enunciados do tema foi sorteado. */
  variant: number;
  sentences: ChallengeSentence[];
}

export interface ChallengeTargets {
  sentences: number;
  /** Palavras diferentes do diário a usar, somando as frases (meta, não bloqueia). */
  words: number;
  cards: number;
}

export const CHALLENGE_TARGETS: Record<LearnerLevel, ChallengeTargets> = {
  beginner: { sentences: 3, words: 2, cards: 30 },
  intermediate: { sentences: 4, words: 3, cards: 60 },
  advanced: { sentences: 5, words: 4, cards: 100 },
};

/** Quantos enunciados existem: por tema de mídia e de tema livre (o suficiente para o máximo semanal). */
export const THEMED_VARIANTS = 3;
export const FREE_VARIANTS = 7;

/** O que a pessoa fez recentemente: é o que decide quais desafios podem sair. */
export interface RecentActivity {
  kinds: ImmersionKind[];
  studiedCards: boolean;
}

/** Número estável a partir de um texto: o sorteio da semana não muda a cada visita. */
function hash(text: string): number {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

type Draw = Pick<WeeklyChallenge, 'type' | 'theme' | 'variant'>;

const keyOf = ({ type, theme, variant }: Draw) => `${type}:${theme}:${variant}`;

/** Candidatos em ordem de sorteio: um de cada tipo estudado por rodada; o tema livre completa. */
function candidates(seed: number, { kinds, studiedCards }: RecentActivity): Draw[] {
  const sources: (ImmersionKind | 'cards')[] = [...new Set(kinds)].sort();
  if (studiedCards) sources.push('cards');
  const start = sources.length > 0 ? seed % sources.length : 0;
  const rotated = [...sources.slice(start), ...sources.slice(0, start)];

  const studied = Array.from({ length: THEMED_VARIANTS }, (_, round) =>
    rotated.flatMap((source): Draw[] => {
      if (source === 'cards') return round === 0 ? [{ type: 'extraCards', theme: null, variant: 0 }] : [];
      return [{ type: 'sentences', theme: source, variant: ((seed >>> 3) + round) % THEMED_VARIANTS }];
    }),
  ).flat();
  const free = Array.from({ length: FREE_VARIANTS }, (_, i): Draw => {
    return { type: 'sentences', theme: null, variant: (seed + i) % FREE_VARIANTS };
  });
  return [...studied, ...free];
}

/** Completa os desafios da semana até `count`, sem repetir os já sorteados. */
export function drawChallenges(
  week: string,
  activity: RecentActivity,
  count: number,
  drawn: WeeklyChallenge[] = [],
): WeeklyChallenge[] {
  const taken = new Set(drawn.map(keyOf));
  const fresh = candidates(hash(week), activity)
    .filter((c) => !taken.has(keyOf(c)))
    .slice(0, Math.max(0, count - drawn.length))
    .map((c, i) => ({ ...c, week, position: drawn.length + i, sentences: [] }));
  return [...drawn, ...fresh].slice(0, count);
}

/** Quais das palavras aparecem em alguma das frases. */
export function wordsUsed(words: string[], sentences: ChallengeSentence[]): string[] {
  return words.filter((word) => sentences.some((s) => s.text.includes(word)));
}
