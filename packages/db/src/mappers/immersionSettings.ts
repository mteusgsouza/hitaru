import type { ImmersionSettings, LearnerLevel } from '@hitaru/core';

export interface ImmersionSettingsRow {
  id: string;
  weekly_goal_minutes: number;
  level: string;
  challenges_enabled: number;
  challenge_count: number | null;
}

/** Há um só usuário no dispositivo: uma linha. */
export const SETTINGS_ROW_ID = 'local';

export function settingsToRow(settings: ImmersionSettings): ImmersionSettingsRow {
  return {
    id: SETTINGS_ROW_ID,
    weekly_goal_minutes: settings.weeklyGoalMinutes,
    level: settings.level,
    challenges_enabled: Number(settings.challengesEnabled),
    challenge_count: settings.challengeCount,
  };
}

export function settingsFromRow(row: ImmersionSettingsRow): ImmersionSettings {
  return {
    weeklyGoalMinutes: row.weekly_goal_minutes,
    level: row.level as LearnerLevel,
    challengesEnabled: row.challenges_enabled === 1,
    challengeCount: row.challenge_count,
  };
}
