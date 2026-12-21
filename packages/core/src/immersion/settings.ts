export type LearnerLevel = 'beginner' | 'intermediate' | 'advanced';

export interface ImmersionSettings {
  weeklyGoalMinutes: number;
  level: LearnerLevel;
  /** O desafio é um extra: dá para desligar sem afetar a meta. */
  challengesEnabled: boolean;
  /** Desafios por semana escolhidos pelo usuário; null = padrão do nível. */
  challengeCount: number | null;
}

export const DEFAULT_IMMERSION_SETTINGS: ImmersionSettings = {
  weeklyGoalMinutes: 60,
  level: 'beginner',
  challengesEnabled: true,
  challengeCount: null,
};

export const CHALLENGES_PER_LEVEL: Record<LearnerLevel, number> = { beginner: 1, intermediate: 2, advanced: 3 };

export const MAX_WEEKLY_CHALLENGES = 7;
