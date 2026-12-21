import type { ImmersionSettingsRepository } from '../immersion/repositories';
import {
  DEFAULT_IMMERSION_SETTINGS,
  MAX_WEEKLY_CHALLENGES,
  type ImmersionSettings,
} from '../immersion/settings';
import { DomainError } from '../shared/errors';

export class SetImmersionSettings {
  constructor(private readonly deps: { settings: ImmersionSettingsRepository }) {}

  async execute(patch: Partial<ImmersionSettings>): Promise<ImmersionSettings> {
    const current = (await this.deps.settings.load()) ?? DEFAULT_IMMERSION_SETTINGS;
    const next = { ...current, ...patch };
    if (!Number.isInteger(next.weeklyGoalMinutes) || next.weeklyGoalMinutes <= 0) {
      throw new DomainError('invalid_goal', 'A meta precisa ser de pelo menos 1 minuto.');
    }
    const count = next.challengeCount;
    if (count !== null && (!Number.isInteger(count) || count < 1 || count > MAX_WEEKLY_CHALLENGES)) {
      throw new DomainError('invalid_count', `Escolha de 1 a ${MAX_WEEKLY_CHALLENGES} desafios por semana.`);
    }
    await this.deps.settings.save(next);
    return next;
  }
}
