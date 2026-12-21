import type { ChallengeType, ImmersionKind, WeeklyChallenge } from '@hitaru/core';

export interface WeeklyChallengeRow {
  /** Semana e posição. */
  id: string;
  week: string;
  position: number;
  type: string;
  theme: string | null;
  variant: number;
  sentences: string;
}

export function challengeToRow(challenge: WeeklyChallenge): WeeklyChallengeRow {
  const sentences = challenge.sentences.map((s) => ({ text: s.text, writtenAt: s.writtenAt.getTime() }));
  return {
    id: `${challenge.week}#${challenge.position}`,
    week: challenge.week,
    position: challenge.position,
    type: challenge.type,
    theme: challenge.theme,
    variant: challenge.variant,
    sentences: JSON.stringify(sentences),
  };
}

export function challengeFromRow(row: WeeklyChallengeRow): WeeklyChallenge {
  const sentences = JSON.parse(row.sentences) as { text: string; writtenAt: number }[];
  return {
    week: row.week,
    position: row.position,
    type: row.type as ChallengeType,
    theme: row.theme as ImmersionKind | null,
    variant: row.variant,
    sentences: sentences.map((s) => ({ text: s.text, writtenAt: new Date(s.writtenAt) })),
  };
}
