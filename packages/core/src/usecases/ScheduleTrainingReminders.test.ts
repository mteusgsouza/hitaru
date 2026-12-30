import { describe, expect, it } from 'vitest';
import type { ReviewLog } from '../review/ReviewLog';
import type { CardId, DeckId, TrainingPlanId } from '../shared/ids';
import { makeTestContext, type TestContext } from '../testing';
import { MAX_REMINDERS } from '../training/buildReminders';
import type { ReminderKind } from '../training/ReminderScheduler';
import type { TrainingPlan } from '../training/TrainingPlan';
import { GetWeeklyChallenge } from './GetWeeklyChallenge';
import { LogImmersion } from './LogImmersion';
import { GetReminderStatus, RefreshReminders, SetReminderSettings } from './RefreshReminders';
import { DeleteTraining, ScheduleTrainingReminders } from './ScheduleTrainingReminders';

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

function setup() {
  const ctx = makeTestContext();
  const refresh = new RefreshReminders({ ...ctx, challenge: new GetWeeklyChallenge(ctx) });
  const deps = { ...ctx, refresh };
  const times = (kind: ReminderKind) => ctx.reminders.scheduled.filter((r) => r.kind === kind).map((r) => r.fireAt);
  return { ctx, refresh, times, save: new ScheduleTrainingReminders(deps), remove: new DeleteTraining(deps), set: new SetReminderSettings(deps) };
}

const studied = (ctx: TestContext, ...dates: Date[]) =>
  ctx.reviewLogs.appendMany(
    dates.map((reviewedAt): ReviewLog => ({
      cardId: 'c' as CardId, deckId: 'd' as DeckId, template: 'recall', rating: 'good', phaseBefore: 'new', reviewedAt, durationMs: 1,
    })),
  );

describe('lembretes de treino', () => {
  it('avisa antes de cada treino futuro e pede a permissão', async () => {
    const { ctx, save, times } = setup();
    await save.execute(plan);
    expect(times('training')).toHaveLength(14);
    expect(times('training').slice(0, 2)).toEqual([new Date(2026, 11, 21, 18, 50), new Date(2026, 11, 23, 18, 50)]);
    expect(ctx.reminders.asked).toBe(1);
  });

  it('editar substitui os avisos antigos, e sem lembrete não pede permissão', async () => {
    const { ctx, save, times } = setup();
    await save.execute({ ...plan, remindBeforeMinutes: null });
    expect(ctx.reminders.asked).toBe(0);
    await save.execute(plan);
    await save.execute({ ...plan, weekdays: [1] }, { ...plan, id: 'plan-2' as TrainingPlanId, remindBeforeMinutes: null });
    expect(times('training')).toHaveLength(14);
    expect(times('training').every((d) => d.getDay() === 1)).toBe(true);
  });

  it('apagar o treino cancela os avisos dele', async () => {
    const { ctx, save, remove, times } = setup();
    await save.execute(plan, { ...plan, id: 'plan-2' as TrainingPlanId, weekdays: [2] });
    await remove.execute(plan.id);
    expect(await ctx.plans.findAll()).toMatchObject([{ id: 'plan-2' }]);
    expect(times('training').every((d) => d.getDay() === 2)).toBe(true);
  });

  it('um aviso que já passou não é agendado', async () => {
    const { save, times } = setup();
    await save.execute({ ...plan, weekdays: [0], time: '10:05' });
    expect(times('training')[0]).toEqual(new Date(2026, 11, 27, 9, 55));
  });

  it('respeita o limite do sistema, ficando com os mais próximos', async () => {
    const { ctx, save } = setup();
    await save.execute(...Array.from({ length: 6 }, (_, i) => ({ ...plan, id: `p${i}` as TrainingPlanId })));
    expect(ctx.reminders.scheduled).toHaveLength(MAX_REMINDERS);
  });

  it('um treino que chegou de outro aparelho é agendado ao refazer', async () => {
    const { ctx, refresh, times } = setup();
    await ctx.plans.save(plan);
    await refresh.execute();
    expect(times('training')).toHaveLength(14);
  });
});

describe('aviso de sequência', () => {
  it('sem sequência não avisa', async () => {
    const { refresh, times } = setup();
    await refresh.execute();
    expect(times('streak')).toEqual([]);
  });

  it('um registro no diário mantém a sequência: o aviso passa para amanhã', async () => {
    const { ctx, refresh, times } = setup();
    await studied(ctx, new Date(2026, 11, 19, 9));
    await new LogImmersion(ctx).execute({ kind: 'anime', title: 'Obra', minutes: 20 });
    await refresh.execute();
    expect(times('streak')).toEqual([new Date(2026, 11, 21, 21)]);
    expect(ctx.reminders.scheduled.find((r) => r.kind === 'streak')?.title).toBe('2 dias seguidos');
  });

  it('avisa hoje às 21h e, depois de estudar, passa para amanhã', async () => {
    const { ctx, refresh, times } = setup();
    await studied(ctx, new Date(2026, 11, 18, 9), new Date(2026, 11, 19, 9));
    await refresh.execute();
    expect(times('streak')).toEqual([new Date(2026, 11, 20, 21)]);
    expect(ctx.reminders.scheduled.find((r) => r.kind === 'streak')?.title).toBe('2 dias seguidos');
    await studied(ctx, ctx.clock.now());
    await refresh.execute();
    expect(times('streak')).toEqual([new Date(2026, 11, 21, 21)]);
  });
});

describe('desafio da semana', () => {
  it('avisa nas sextas às 20h, menos na semana já cumprida', async () => {
    const { ctx, refresh, times } = setup();
    ctx.clock.set(new Date(2026, 11, 16, 10));
    await refresh.execute();
    expect(times('challenge')).toEqual([18, 25, 32].map((day) => new Date(2026, 11, day, 20)));

    const { items } = await new GetWeeklyChallenge(ctx).execute();
    const sentences = Array.from({ length: 5 }, () => ({ text: '水を飲む。', writtenAt: ctx.clock.now() }));
    await ctx.challenges.saveMany(items.map((i) => ({ ...i.challenge, sentences })));
    await refresh.execute();
    expect(times('challenge')).toEqual([25, 32].map((day) => new Date(2026, 11, day, 20)));
  });

  it('desafios desligados não avisam', async () => {
    const { ctx, refresh, times } = setup();
    await ctx.settings.save({ weeklyGoalMinutes: 60, level: 'beginner', challengesEnabled: false, challengeCount: null });
    await refresh.execute();
    expect(times('challenge')).toEqual([]);
  });
});

describe('preferências de aviso', () => {
  it('desligar cancela sem pedir permissão; ligar pede', async () => {
    const { ctx, set, times } = setup();
    await set.execute({ challenge: false });
    expect([times('challenge'), ctx.reminders.asked]).toEqual([[], 0]);
    await set.execute({ challenge: true });
    expect(ctx.reminders.asked).toBe(1);
    expect(times('challenge').length).toBeGreaterThan(0);
    expect(await new GetReminderStatus(ctx).execute()).toEqual({ streak: true, challenge: true, supported: true, permitted: true });
  });

  it('onde não há notificações, nada é agendado', async () => {
    const { ctx, save } = setup();
    ctx.reminders.supported = false;
    await save.execute(plan);
    expect(ctx.reminders.scheduled).toEqual([]);
    expect((await ctx.plans.findAll())).toHaveLength(1);
  });
});
