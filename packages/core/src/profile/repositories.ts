import type { Goal } from './Goal';
import type { LearnerProfile } from './LearnerProfile';

export interface GoalRepository {
  /** Na ordem em que foram salvos. */
  findAll(): Promise<Goal[]>;
  /** Troca a lista inteira; chame dentro de uma unidade de trabalho. */
  replaceAll(goals: Goal[]): Promise<void>;
}

export interface LearnerProfileRepository {
  /** null enquanto o onboarding não foi respondido nem pulado. */
  load(): Promise<LearnerProfile | null>;
  save(profile: LearnerProfile): Promise<void>;
}
