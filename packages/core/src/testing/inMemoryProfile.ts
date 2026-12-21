import type { Goal } from '../profile/Goal';
import type { LearnerProfile } from '../profile/LearnerProfile';
import type { GoalRepository, LearnerProfileRepository } from '../profile/repositories';

export class InMemoryGoalRepository implements GoalRepository {
  items: Goal[] = [];
  findAll = async () => [...this.items];
  replaceAll = async (goals: Goal[]) => void (this.items = [...goals]);
}

export class InMemoryLearnerProfileRepository implements LearnerProfileRepository {
  profile: LearnerProfile | null = null;
  load = async () => this.profile;
  save = async (profile: LearnerProfile) => void (this.profile = profile);
}
