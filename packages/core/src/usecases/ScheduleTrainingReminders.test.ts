import { describe, expect, it } from 'vitest';
import type { DeckId, TrainingPlanId } from '../shared/ids';
import { makeTestContext } from '../testing';
import type { TrainingPlan } from '../training/TrainingPlan';
import { ScheduleTrainingReminders } from './ScheduleTrainingReminders';

// O contexto de teste começa em 20/12/2026 (domingo), 10:00.
const plan: TrainingPlan = {
  id: 'plan-1' as TrainingPlanId,
  name: 'Kanji N5',
  deckIds: ['deck-n5' as DeckId],
  weekdays: [1, 3, 5],
  time: '19:00',
  durationMinutes: 20,
  remindBeforeMinutes: 10,
};

describe('ScheduleTrainingReminders', () => {
  it('agenda lembretes antes de cada treino futuro', async () => {
    const ctx = makeTestContext();

    const reminders = await new ScheduleTrainingReminders(ctx).execute(plan);

    expect(reminders).toHaveLength(14);
    expect(reminders[0]!.fireAt).toEqual(new Date(2026, 11, 21, 18, 50)); // segunda
    expect(reminders[1]!.fireAt).toEqual(new Date(2026, 11, 23, 18, 50)); // quarta
    expect(await ctx.plans.findAll()).toHaveLength(1);
  });

  it('substitui lembretes antigos ao editar o plano', async () => {
    const ctx = makeTestContext();
    const useCase = new ScheduleTrainingReminders(ctx);

    await useCase.execute(plan);
    await useCase.execute({ ...plan, remindBeforeMinutes: null });

    expect(ctx.reminders.scheduled).toHaveLength(0);
  });
});
