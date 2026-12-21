import { describe, expect, it } from 'vitest';
import type { Goal } from '../../profile/Goal';
import type { TransactionalRepositories, UnitOfWork } from '../../shared/UnitOfWork';
import { CompleteOnboarding } from '../../usecases/CompleteOnboarding';
import { FixedClock } from '../fakes';
import type { MakeRepositories } from './types';

const goals: Goal[] = [
  { kind: 'jlpt', level: 'N4', targetDate: new Date(2027, 6, 1) },
  { kind: 'writtenKanji', target: 300 },
  { kind: 'interest', interest: 'travel' },
  { kind: 'interest', interest: 'anime' },
];

export function profileContract(make: MakeRepositories): void {
  describe('perfil', () => {
    goalsContract(make);
    onboardingContract(make);
  });
}

function goalsContract(make: MakeRepositories): void {
  it('troca a lista de objetivos inteira, mantendo a ordem', async () => {
    const repositories = await make();
    expect(await repositories.goals.findAll()).toEqual([]);
    await repositories.goals.replaceAll(goals);
    expect(await repositories.goals.findAll()).toEqual(goals);
    await repositories.goals.replaceAll([{ kind: 'jlpt', level: 'N3', targetDate: null }]);
    expect(await repositories.goals.findAll()).toEqual([{ kind: 'jlpt', level: 'N3', targetDate: null }]);
  });

  it('guarda o perfil, inclusive o de quem pulou', async () => {
    const { learner } = await make();
    expect(await learner.load()).toBeNull();
    const skipped = { declaredLevel: null, onboardedAt: new Date(2026, 11, 20) };
    await learner.save(skipped);
    expect(await learner.load()).toEqual(skipped);
    await learner.save({ ...skipped, declaredLevel: 'n4' });
    expect((await learner.load())?.declaredLevel).toBe('n4');
  });
}

/** A mesma unidade de trabalho, mas com a gravação das preferências quebrada. */
function failingSettings(real: UnitOfWork): UnitOfWork {
  const broken = (tx: TransactionalRepositories) => {
    tx.settings.save = async () => {
      throw new Error('falha no meio');
    };
  };
  return {
    run: (work) =>
      real.run((tx) => {
        broken(tx);
        return work(tx);
      }),
  };
}

function onboardingContract(make: MakeRepositories): void {
  it('o onboarding não fica pela metade', async () => {
    const repositories = await make();
    const { unitOfWork } = repositories;
    const answers = { level: 'n4' as const, choices: ['jlpt' as const], dailyMinutes: 20 };
    const clock = new FixedClock(new Date(2026, 11, 20));
    const failing = new CompleteOnboarding({ unitOfWork: failingSettings(unitOfWork), clock });

    await expect(failing.execute(answers)).rejects.toThrow('falha no meio');
    expect(await repositories.learner.load()).toBeNull();
    expect(await repositories.goals.findAll()).toEqual([]);

    await new CompleteOnboarding({ unitOfWork, clock }).execute(answers);
    expect(await repositories.goals.findAll()).toEqual([{ kind: 'jlpt', level: 'N3', targetDate: null }]);
    expect(await repositories.settings.load()).toMatchObject({ weeklyGoalMinutes: 140, level: 'intermediate' });
  });
}
