import { describe, expect, it } from 'vitest';
import { drawChallenges } from '../immersion/WeeklyChallenge';
import type { CardId, DeckId } from '../shared/ids';
import { makeTestContext, type TestContext } from '../testing/context';
import { CapturePhrase } from './CapturePhrase';
import { GetWeeklyChallenge } from './GetWeeklyChallenge';
import { LogImmersion } from './LogImmersion';
import { SetImmersionSettings } from './SetImmersionSettings';
import { SubmitChallengeSentence } from './SubmitChallengeSentence';

function setup() {
  const ctx = makeTestContext();
  const get = new GetWeeklyChallenge(ctx);
  return { ctx, get, submit: new SubmitChallengeSentence({ ...ctx, challenge: get }) };
}

const review = async (ctx: TestContext, n: number) => {
  for (let i = 0; i < n; i += 1) {
    await ctx.reviewLogs.append({
      cardId: 'c' as CardId,
      deckId: 'd' as DeckId,
      rating: 'good',
      template: 'recognition',
      phaseBefore: 'review',
      reviewedAt: ctx.clock.now(),
      durationMs: 1000,
    });
  }
};

const anime = { kind: 'anime' as const, title: 'Obra', minutes: 20 };

describe('sorteio dos desafios', () => {
  const draw = (kinds: ('manga' | 'anime')[], studiedCards: boolean, count = 1) =>
    drawChallenges('2026-12-14', { kinds, studiedCards }, count);

  it('segue o que a pessoa anda fazendo', () => {
    expect(draw([], false)).toMatchObject([{ type: 'sentences', theme: null, position: 0 }]);
    expect(draw(['manga', 'manga'], false)[0]?.theme).toBe('manga');
    expect(draw([], true)[0]?.type).toBe('extraCards');
  });

  it('nunca repete, mesmo no máximo com um só tipo de estudo', () => {
    for (const challenges of [draw([], false, 7), draw(['anime'], false, 7), draw([], true, 7)]) {
      const keys = challenges.map((c) => `${c.type}:${c.theme}:${c.variant}`);
      expect(new Set(keys).size).toBe(7);
    }
    const mixed = draw(['anime', 'manga'], true, 3);
    expect(new Set(mixed.map((c) => c.theme ?? c.type)).size).toBe(3);
  });

  it('só fica fixo na semana depois que há atividade', async () => {
    const { ctx, get } = setup();
    expect((await get.execute()).items[0]?.challenge.theme).toBeNull();

    await new LogImmersion(ctx).execute(anime);
    expect((await get.execute()).items[0]?.challenge.theme).toBe('anime');
    await review(ctx, 1);
    expect((await get.execute()).items[0]?.challenge.theme).toBe('anime');
  });
});

describe('quantidade e liga/desliga', () => {
  it('o nível define quantos, o usuário sobrescreve e o sorteado é mantido', async () => {
    const { ctx, get } = setup();
    const set = new SetImmersionSettings(ctx);
    await new LogImmersion(ctx).execute(anime);
    const [first] = (await get.execute()).items;

    await set.execute({ level: 'advanced' });
    const advanced = await get.execute();
    expect(advanced.items).toHaveLength(3);
    expect(advanced.items[0]?.challenge).toEqual(first?.challenge);
    expect(advanced.targets.sentences).toBe(5);

    await set.execute({ challengeCount: 5 });
    expect((await get.execute()).items).toHaveLength(5);
    await set.execute({ challengeCount: null, level: 'intermediate' });
    expect((await get.execute()).items).toHaveLength(2);
    await expect(set.execute({ challengeCount: 8 })).rejects.toThrow('1 a 7');
  });

  it('desligado não sorteia nada e não mexe na meta', async () => {
    const { ctx, get, submit } = setup();
    await new LogImmersion(ctx).execute(anime);
    const settings = await new SetImmersionSettings(ctx).execute({ challengesEnabled: false });

    expect((await get.execute()).items).toEqual([]);
    expect(await ctx.challenges.findByWeek('2026-12-14')).toEqual([]);
    expect(settings.weeklyGoalMinutes).toBe(60);
    await expect(submit.accept(0, 'a。')).rejects.toThrow();
  });
});

describe('desafio de frases', () => {
  it('corrige, guarda a frase e conta as palavras do diário', async () => {
    const { ctx, get, submit } = setup();
    const entry = await new LogImmersion(ctx).execute(anime);
    await new CapturePhrase(ctx).execute({ entryId: entry.id, text: '魔法' });

    const correction = await submit.check('魔法はきれいだでした。');
    expect(correction.corrected).toBe('魔法はきれいでした。');
    await submit.accept(0, correction.corrected);
    expect((await get.execute()).items[0]).toMatchObject({ used: ['魔法'], completed: false });

    await submit.accept(0, '二。');
    await submit.accept(0, '三。');
    expect((await get.execute()).items[0]?.completed).toBe(true);
    await expect(submit.accept(0, '四。')).rejects.toThrow('não pede mais');
    await expect(submit.check(' ')).rejects.toThrow('Escreva');
  });
});

describe('desafio de cards', () => {
  it('conclui ao responder a quantidade da semana', async () => {
    const { ctx, get, submit } = setup();
    await review(ctx, 30);

    const view = await get.execute();
    expect(view).toMatchObject({ cardsDone: 30, items: [{ challenge: { type: 'extraCards' }, completed: true }] });
    await expect(submit.accept(0, 'a。')).rejects.toThrow();
  });
});
