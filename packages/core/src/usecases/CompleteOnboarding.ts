import { DEFAULT_IMMERSION_SETTINGS } from '../immersion/settings';
import { DEFAULT_WRITTEN_KANJI, goalKey, type Goal, type Interest } from '../profile/Goal';
import { IMMERSION_LEVEL, SUGGESTED_JLPT, type DeclaredLevel, type LearnerProfile } from '../profile/LearnerProfile';
import type { LearnerProfileRepository } from '../profile/repositories';
import type { Clock } from '../shared/clock';
import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';

export type GoalChoice = 'jlpt' | 'write' | Interest;

export interface OnboardingAnswers {
  level: DeclaredLevel | null;
  choices: GoalChoice[];
  /** Vira a meta semanal (× 7); null mantém a atual. */
  dailyMinutes: number | null;
}

export const SKIPPED_ONBOARDING: OnboardingAnswers = { level: null, choices: [], dailyMinutes: null };

function goalOf(choice: GoalChoice, level: DeclaredLevel | null): Goal {
  if (choice === 'jlpt') return { kind: 'jlpt', level: SUGGESTED_JLPT[level ?? 'zero'], targetDate: null };
  if (choice === 'write') return { kind: 'writtenKanji', target: DEFAULT_WRITTEN_KANJI };
  return { kind: 'interest', interest: choice };
}

/** Grava as respostas (ou o "pular") de uma vez. Ficam no aparelho e seguem para a conta, se houver. */
export class CompleteOnboarding {
  constructor(private readonly deps: { unitOfWork: UnitOfWork; clock: Clock }) {}

  execute(answers: OnboardingAnswers): Promise<void> {
    return this.deps.unitOfWork.run((tx) => this.save(tx, answers));
  }

  private async save(tx: TransactionalRepositories, { level, choices, dailyMinutes }: OnboardingAnswers) {
    await tx.learner.save({ declaredLevel: level, onboardedAt: this.deps.clock.now() });
    if (choices.length > 0) {
      const current = await tx.goals.findAll();
      const goals = choices.map((c) => goalOf(c, level));
      await tx.goals.replaceAll(goals.map((g) => current.find((old) => goalKey(old) === goalKey(g)) ?? g));
    }
    if (level === null && dailyMinutes === null) return;
    const settings = (await tx.settings.load()) ?? DEFAULT_IMMERSION_SETTINGS;
    await tx.settings.save({
      ...settings,
      level: level ? IMMERSION_LEVEL[level] : settings.level,
      weeklyGoalMinutes: dailyMinutes ? dailyMinutes * 7 : settings.weeklyGoalMinutes,
    });
  }
}

export class GetLearnerProfile {
  constructor(private readonly deps: { learner: LearnerProfileRepository }) {}

  execute = (): Promise<LearnerProfile | null> => this.deps.learner.load();
}
