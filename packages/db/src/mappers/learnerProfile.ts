import type { DeclaredLevel, LearnerProfile } from '@hitaru/core';

export interface LearnerProfileRow {
  id: string;
  declared_level: string | null;
  onboarded_at: number;
}

/** Há um só usuário no dispositivo: uma linha. */
export const PROFILE_ROW_ID = 'local';

export function learnerProfileToRow(profile: LearnerProfile): LearnerProfileRow {
  return {
    id: PROFILE_ROW_ID,
    declared_level: profile.declaredLevel,
    onboarded_at: profile.onboardedAt.getTime(),
  };
}

export function learnerProfileFromRow(row: LearnerProfileRow): LearnerProfile {
  return { declaredLevel: row.declared_level as DeclaredLevel | null, onboardedAt: new Date(row.onboarded_at) };
}
