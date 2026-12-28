import { describe, expect, it } from 'vitest';
import type { DeckId, UserId } from '../shared/ids';
import { makeTestContext } from '../testing/context';
import { anOfficialDeck } from '../testing/fixtures';
import { CapturePhrase } from './CapturePhrase';
import { CreateDeckFromEntry } from './CreateDeckFromEntry';
import { GetEntryDetail } from './GetEntryDetail';
import { GetStudyQueue } from './GetStudyQueue';
import { GetWeeklyImmersion } from './GetWeeklyImmersion';
import { LogImmersion } from './LogImmersion';
import { SetImmersionSettings } from './SetImmersionSettings';

const me = 'local' as UserId;
const anime = { kind: 'anime' as const, title: ' Obra ', episode: 3, minutes: 24 };

async function withPhrases() {
  const ctx = makeTestContext();
  const entry = await new LogImmersion(ctx).execute(anime);
  const capture = new CapturePhrase(ctx);
  const known = await capture.execute({ entryId: entry.id, text: '魔法', timestamp: '18:27' });
  const unknown = await capture.execute({ entryId: entry.id, text: '猫舌' });
  return { ctx, entry, known, unknown, capture };
}

describe('registrar e capturar', () => {
  it('registra, edita sem perder a data e valida', async () => {
    const ctx = makeTestContext();
    const log = new LogImmersion(ctx);
    const entry = await log.execute(anime);
    ctx.clock.set(new Date(2026, 11, 21));
    const edited = await log.execute({ ...anime, id: entry.id, comprehension: 'most' });

    expect(edited).toMatchObject({ title: 'Obra', comprehension: 'most', consumedAt: entry.consumedAt });
    await expect(log.execute({ ...anime, title: ' ' })).rejects.toThrow('título');
    await expect(log.execute({ ...anime, minutes: 0 })).rejects.toThrow('minutos');
    await expect(log.execute({ ...anime, episode: 1.5 })).rejects.toThrow('episódio');
  });

  it('guarda o chat só em lives e descarta o que o tipo novo não tem', async () => {
    const log = new LogImmersion(makeTestContext());
    const live = await log.execute({ ...anime, kind: 'live', episode: 1.5, joinedChat: true });
    expect(live).toMatchObject({ kind: 'live', episode: null, joinedChat: true });

    const rated = await log.execute({ ...anime, id: live.id, kind: 'live', comprehension: 'some' });
    expect(rated).toMatchObject({ comprehension: 'some', joinedChat: true });
    expect(await log.execute({ ...live, kind: 'video' })).toMatchObject({ kind: 'video', joinedChat: false });
  });

  it('o dicionário preenche o que conhece e o usuário pode ajustar', async () => {
    const { capture, entry, known, unknown } = await withPhrases();
    expect(known).toMatchObject({ reading: 'まほう', meaning: 'magia' });
    expect(unknown).toMatchObject({ reading: '', meaning: '' });

    const fixed = await capture.execute({ id: unknown.id, entryId: entry.id, text: '猫舌', meaning: 'língua de gato' });
    expect(fixed).toMatchObject({ meaning: 'língua de gato', reading: '' });
    await expect(capture.execute({ entryId: entry.id, text: '  ' })).rejects.toThrow();
  });
});

describe('criar deck a partir do registro', () => {
  it('cria um deck privado que já pode ser estudado e reaproveita depois', async () => {
    const { ctx, entry, known, unknown } = await withPhrases();
    const create = new CreateDeckFromEntry(ctx);
    const deck = await create.execute({ entryId: entry.id, phraseIds: [known.id], userId: me });

    expect(deck).toMatchObject({ title: 'Obra', ownerId: me, visibility: 'private' });
    const queue = await new GetStudyQueue(ctx).execute([deck.id], undefined, 'recognition');
    expect(queue.newCards).toHaveLength(1);

    const detail = await new GetEntryDetail(ctx).execute(entry.id, me);
    expect(detail.linkedDeck?.id).toBe(deck.id);
    expect(detail.phrases.map((p) => p.noteId !== null)).toEqual([true, false]);

    await create.execute({ entryId: entry.id, phraseIds: [unknown.id], userId: me, deckId: deck.id });
    expect(await ctx.notes.findByDeck(deck.id)).toHaveLength(2);
    expect(await ctx.cards.findByDeck(deck.id)).toHaveLength(4);
  });

  it('exige frases e não escreve em deck alheio', async () => {
    const { ctx, entry, known } = await withPhrases();
    await ctx.decks.save(anOfficialDeck());
    const create = new CreateDeckFromEntry(ctx);
    const input = { entryId: entry.id, userId: me };
    const official = 'deck-n5' as DeckId;

    await expect(create.execute({ ...input, phraseIds: [] })).rejects.toThrow('Selecione');
    await expect(create.execute({ ...input, phraseIds: [known.id], deckId: official })).rejects.toThrow('próprios');
  });
});

describe('semana de imersão', () => {
  it('soma minutos por dia, de segunda a domingo, contra a meta', async () => {
    const { ctx, entry } = await withPhrases();
    const log = new LogImmersion(ctx);
    await log.execute({ ...anime, minutes: 10, consumedAt: new Date(2026, 11, 14, 9) });
    await log.execute({ ...anime, minutes: 99, consumedAt: new Date(2026, 11, 13, 9) });
    const weekly = new GetWeeklyImmersion(ctx);

    const week = await weekly.execute();
    expect(week.days.map((d) => d.minutes)).toEqual([10, 0, 0, 0, 0, 0, 24]);
    expect(week).toMatchObject({ totalMinutes: 34, goalMinutes: 60, phraseCount: 2 });
    expect(week.recent[0]).toMatchObject({ entry: { id: entry.id }, phraseCount: 2 });

    const settings = new SetImmersionSettings(ctx);
    await settings.execute({ weeklyGoalMinutes: 120 });
    expect((await weekly.execute()).goalMinutes).toBe(120);
    await expect(settings.execute({ weeklyGoalMinutes: 0 })).rejects.toThrow('meta');
  });
});
