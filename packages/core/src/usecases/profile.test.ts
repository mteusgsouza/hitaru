import { beforeEach, describe, expect, it } from 'vitest';
import type { CardTemplate } from '../cards/Card';
import { estimateSkill, overallLevel, readinessFor } from '../profile/SkillEstimate';
import type { SrsScheduler } from '../review/SrsScheduler';
import { newSrsState } from '../review/SrsState';
import type { CardId, DeckId } from '../shared/ids';
import { addDays } from '../shared/week';
import { makeTestContext, type TestContext } from '../testing/context';
import { aNote, anOfficialDeck } from '../testing/fixtures';
import { aReviewLog, anEntry } from '../testing/reportFixtures';
import { CompleteOnboarding, SKIPPED_ONBOARDING } from './CompleteOnboarding';
import { EstimateJlptReadiness } from './EstimateJlptReadiness';
import { GetEvolution } from './GetEvolution';
import { GetProfileSummary } from './GetProfileSummary';
import { GetWeeklyImmersion } from './GetWeeklyImmersion';
import { LogImmersion } from './LogImmersion';
import { SetGoals } from './SetGoals';

let ctx: TestContext;
beforeEach(() => void (ctx = makeTestContext()));

const deckId = 'deck-n5' as DeckId;

async function aMasteredKanji(template: CardTemplate, expression = '日本') {
  await ctx.decks.save(anOfficialDeck());
  const note = aNote(deckId, 1, expression);
  await ctx.notes.saveMany([note]);
  const srs = { ...newSrsState(ctx.clock.now()), phase: 'review' as const, scheduledDays: 30 };
  await ctx.cards.saveMany([{ id: 'c1' as CardId, noteId: note.id, deckId, template, srs, suspended: false }]);
}

function profileSummary() {
  const estimate = new EstimateJlptReadiness(ctx);
  return new GetProfileSummary({ ...ctx, estimate, weekly: new GetWeeklyImmersion(ctx) });
}

describe('estimativas', () => {
  it('nível é o maior alcançado e o progresso mira o seguinte', () => {
    expect(estimateSkill('kanji', 50)).toMatchObject({ level: null, next: 'N5', progress: 0.5 });
    expect(estimateSkill('kanji', 150)).toMatchObject({ level: 'N5', next: 'N4', progress: 0.5 });
    expect(estimateSkill('speaking', null)).toMatchObject({ value: null, level: null });
  });

  it('prontidão é a média de vocabulário, kanji e gramática', () => {
    const counts = { vocabulary: 800, kanji: 50, grammar: 0, reading: 999, listening: 999 };
    expect(readinessFor('N5', counts)).toBeCloseTo(0.5);
    expect(overallLevel(counts)).toBeNull();
  });
});

describe('EstimateJlptReadiness', () => {
  it('conta só o que foi dominado no modo pedido', async () => {
    await aMasteredKanji('recognition');
    const estimate = new EstimateJlptReadiness(ctx);
    const kanji = async (t: CardTemplate) => (await estimate.execute(t)).skills.find((s) => s.area === 'kanji');
    expect((await kanji('recognition'))?.value).toBe(2);
    expect((await kanji('recall'))?.value).toBe(0);
  });

  it('pondera as horas de imersão pela compreensão', async () => {
    const log = new LogImmersion(ctx);
    await log.execute({ kind: 'anime', title: 'A', minutes: 60, comprehension: 'most' });
    await log.execute({ kind: 'manga', title: 'B', minutes: 60, comprehension: 'little' });
    const { skills, level, next } = await new EstimateJlptReadiness(ctx).execute('recognition');
    expect(skills.find((s) => s.area === 'listening')?.value).toBeCloseTo(1);
    expect(skills.find((s) => s.area === 'reading')?.value).toBeCloseTo(0.3);
    expect({ level, next }).toEqual({ level: null, next: 'N5' });
  });

  it('vídeos e lives contam como audição, e o chat também como um pouco de leitura', async () => {
    const log = new LogImmersion(ctx);
    const hour = { minutes: 60, comprehension: 'most' as const };
    await log.execute({ ...hour, kind: 'video', title: 'A' });
    await log.execute({ ...hour, kind: 'live', title: 'B' });
    await log.execute({ ...hour, kind: 'live', title: 'C', joinedChat: true });
    const { skills } = await new EstimateJlptReadiness(ctx).execute('recognition');
    expect(skills.find((s) => s.area === 'listening')?.value).toBeCloseTo(3);
    expect(skills.find((s) => s.area === 'reading')?.value).toBeCloseTo(0.25);
  });
});

describe('GetEvolution', () => {
  /** Domina no terceiro acerto. */
  const scheduler: SrsScheduler = {
    next: (state, rating) => {
      const reps = rating === 'again' ? 0 : state.reps + 1;
      return { ...state, reps, phase: 'review', scheduledDays: reps >= 3 ? 30 : 1 };
    },
    preview: () => {
      throw new Error('não usado');
    },
  };

  const log = (day: number, rating: 'good' | 'again', template: CardTemplate = 'recognition') =>
    ctx.reviewLogs.append({
      cardId: 'c1' as CardId,
      deckId,
      rating,
      template,
      phaseBefore: 'review',
      reviewedAt: new Date(2026, 11, day, 9),
      durationMs: 1000,
    });

  it('data o domínio no histórico e mede a retenção, por modo', async () => {
    for (const day of [14, 15, 16]) await log(day, 'good');
    await log(17, 'again');
    await log(18, 'good', 'recall');
    const evolution = new GetEvolution({ ...ctx, scheduler });

    const week = await evolution.execute({ period: 'week', template: 'recognition' });
    expect(week.bars.map((b) => b.value)).toEqual([0, 0, 1, 0, 0, 0, 0]);
    expect(week).toMatchObject({ mastered: 1, retention: 0.75, current: 6 });
    expect(await evolution.execute({ period: 'week', template: 'recall' })).toMatchObject({ mastered: 0 });
  });

  it('mês mostra seis meses e ano os quatro trimestres', async () => {
    const evolution = new GetEvolution({ ...ctx, scheduler });
    const month = await evolution.execute({ period: 'month', template: 'recognition' });
    expect(month.bars).toHaveLength(6);
    expect(month.bars[0]?.start).toEqual(new Date(2026, 6, 1));
    expect(month.retention).toBeNull();
    const year = await evolution.execute({ period: 'year', template: 'recognition' });
    expect(year.bars).toHaveLength(4);
    expect(year.current).toBe(3);
  });
});

describe('SetGoals', () => {
  it('recusa objetivo repetido ou sem número', async () => {
    const set = new SetGoals(ctx);
    const travel = { kind: 'interest', interest: 'travel' } as const;
    await expect(set.execute([travel, travel])).rejects.toThrow('repetido');
    await expect(set.execute([{ kind: 'writtenKanji', target: 0 }])).rejects.toThrow();
    await set.execute([travel]);
    expect(await ctx.goals.findAll()).toEqual([travel]);
  });
});

describe('CompleteOnboarding', () => {
  it('pular só marca que já foi visto', async () => {
    await new SetGoals(ctx).execute([{ kind: 'writtenKanji', target: 10 }]);
    await new CompleteOnboarding(ctx).execute(SKIPPED_ONBOARDING);
    expect(await ctx.learner.load()).toEqual({ declaredLevel: null, onboardedAt: ctx.clock.now() });
    expect(await ctx.goals.findAll()).toHaveLength(1);
    expect(await ctx.settings.load()).toBeNull();
  });

  it('não sobrescreve um objetivo que já existia', async () => {
    await new SetGoals(ctx).execute([{ kind: 'writtenKanji', target: 10 }]);
    await new CompleteOnboarding(ctx).execute({ level: 'zero', choices: ['write', 'talk'], dailyMinutes: null });
    expect(await ctx.goals.findAll()).toEqual([
      { kind: 'writtenKanji', target: 10 },
      { kind: 'interest', interest: 'talk' },
    ]);
    expect((await ctx.settings.load())?.weeklyGoalMinutes).toBe(60);
  });
});

describe('GetProfileSummary', () => {
  it('perfil vazio não inventa nada', async () => {
    const summary = await profileSummary().execute();
    expect(summary).toMatchObject({ since: null, streak: 0, templates: [], goals: [] });
    expect(summary.week).toEqual({ totalMinutes: 0, goalMinutes: 60 });
  });

  it('um dia só com registro no diário mantém a sequência', async () => {
    const now = ctx.clock.now();
    await ctx.reviewLogs.append(aReviewLog(addDays(now, -2)));
    await ctx.immersion.save(anEntry('ontem', addDays(now, -1)));
    expect((await profileSummary().execute()).streak).toBe(2);
  });

  it('mede os objetivos com o que foi estudado', async () => {
    await aMasteredKanji('writing');
    await new SetGoals(ctx).execute([
      { kind: 'writtenKanji', target: 4 },
      { kind: 'jlpt', level: 'N5', targetDate: null },
    ]);
    const summary = await profileSummary().execute('recall');
    expect(summary.template).toBe('writing');
    expect(summary.goals[0]).toMatchObject({ current: 2, progress: 0.5 });
    expect(summary.goals[1]?.progress).toBeCloseTo(2 / 100 / 3);
  });
});
