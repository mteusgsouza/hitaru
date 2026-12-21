import { goalKey, type Goal } from '../profile/Goal';
import { DomainError } from '../shared/errors';
import type { UnitOfWork } from '../shared/UnitOfWork';

export function assertValidGoals(goals: Goal[]): void {
  if (new Set(goals.map(goalKey)).size !== goals.length) {
    throw new DomainError('duplicate_goal', 'Há um objetivo repetido.');
  }
  for (const goal of goals) {
    if (goal.kind === 'writtenKanji' && (!Number.isInteger(goal.target) || goal.target <= 0)) {
      throw new DomainError('invalid_goal', 'Informe quantos kanji você quer escrever.');
    }
    if (goal.kind === 'jlpt' && goal.targetDate && Number.isNaN(goal.targetDate.getTime())) {
      throw new DomainError('invalid_date', 'A data da prova não é válida.');
    }
  }
}

/** Substitui os objetivos do perfil. */
export class SetGoals {
  constructor(private readonly deps: { unitOfWork: UnitOfWork }) {}

  async execute(goals: Goal[]): Promise<void> {
    assertValidGoals(goals);
    await this.deps.unitOfWork.run((tx) => tx.goals.replaceAll(goals));
  }
}
