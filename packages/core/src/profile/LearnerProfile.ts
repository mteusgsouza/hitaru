import type { LearnerLevel } from '../immersion/settings';
import type { JlptLevel } from './Goal';

/** O que a pessoa disse saber no onboarding. Não entra nas estimativas. */
export type DeclaredLevel = 'zero' | 'kana' | 'n5' | 'n4' | 'n3plus';

export interface LearnerProfile {
  /** null quando o onboarding foi pulado. */
  declaredLevel: DeclaredLevel | null;
  onboardedAt: Date;
}

/** Nível usado pelos desafios semanais. */
export const IMMERSION_LEVEL: Record<DeclaredLevel, LearnerLevel> = {
  zero: 'beginner',
  kana: 'beginner',
  n5: 'beginner',
  n4: 'intermediate',
  n3plus: 'advanced',
};

/** Prova sugerida para quem escolhe "Passar no JLPT": a seguinte ao que já sabe. */
export const SUGGESTED_JLPT: Record<DeclaredLevel, JlptLevel> = {
  zero: 'N5',
  kana: 'N5',
  n5: 'N4',
  n4: 'N3',
  n3plus: 'N2',
};
