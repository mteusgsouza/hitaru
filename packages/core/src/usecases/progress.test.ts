import { beforeEach, describe, expect, it } from 'vitest';
import { dueTotal } from '../progress/DeckOverview';
import { studyStreak } from '../progress/streak';
import { shouldRepeatInSession } from '../review/session';
import type { DeckId, TrainingPlanId, UserId } from '../shared/ids';
import { aDeckPackage, makeTestContext, type TestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';
import { AnswerCard } from './AnswerCard';
import { ForkDeck } from './ForkDeck';
import { GetAgenda } from './GetAgenda';
import { GetDeckDetail } from './GetDeckDetail';
import { GetDeckOverviews } from './GetDeckOverviews';
import { GetStudySession } from './GetStudySession';
import { GetTodaySummary } from './GetTodaySummary';
import { SearchCatalog } from './SearchCatalog';

const DECK = 'deck-n5' as DeckId;
let ctx: TestContext;

beforeEach(() => {
  ctx = makeTestContext([aDeckPackage(3)]);
});

const add = () => new AddCatalogDeck(ctx).execute(DECK);
const session = () => new GetStudySession(ctx).execute({ template: 'recognition' });
const today = () => new GetTodaySummary({ ...ctx, overviews: new GetDeckOverviews(ctx) }).execute();
const detail = () => new GetDeckDetail({ ...ctx, overviews: new GetDeckOverviews(ctx) }).execute(DECK);

describe('AddCatalogDeck com modos', () => {
  it('cria cards só dos modos escolhidos e exige ao menos um', async () => {
    await expect(new AddCatalogDeck(ctx).execute(DECK, [])).rejects.toThrow('modo');
    await new AddCatalogDeck(ctx).execute(DECK, ['recall']);
    expect((await ctx.cards.findByDeck(DECK)).map((c) => c.template)).toEqual(['recall', 'recall', 'recall']);
  });
});

describe('sessão e resumo do dia', () => {
  it('monta a sessão com um único modo, com nota e título do deck', async () => {
    await add();
    const items = await session();
    expect(items).toHaveLength(3);
    expect(items.every((i) => i.card.template === 'recognition')).toBe(true);
    expect(items[0]?.deckTitle).toBe('Kanji JLPT N5');
  });

  it('separa a carga e o feito por modo e conta a sequência', async () => {
    await add();
    const [first] = await session();
    await new AnswerCard(ctx).execute({ cardId: first!.card.id, rating: 'good', durationMs: 1 });
    const summary = await today();
    expect(summary.streak).toBe(1);
    expect(summary.modes).toEqual([
      expect.objectContaining({ template: 'recognition', newCards: 2, done: 1 }),
      expect.objectContaining({ template: 'writing', newCards: 3, done: 0 }),
    ]);
    expect(dueTotal(summary.decks[0]!)).toBe(5);
    expect(summary.decks[0]!.studied).toBeCloseTo(1 / 6);
  });

  it('detalha deck do catálogo e deck já adicionado', async () => {
    expect(await detail()).toMatchObject({ overview: null, noteCount: 3, templates: ['recognition', 'writing'] });
    await add();
    expect((await detail()).overview?.noteCount).toBe(3);
  });

  it('busca no catálogo e marca os adicionados', async () => {
    const search = new SearchCatalog(ctx);
    expect(await search.execute({ text: 'n5' })).toMatchObject({ results: [{ added: false }] });
    expect(await search.execute({ category: 'kana' })).toMatchObject({ results: [] });
    await add();
    expect(await search.execute()).toMatchObject({ results: [{ added: true }] });
  });

  it('cria minha versão direto do catálogo sem adicionar o original', async () => {
    const fork = await new ForkDeck(ctx).execute({ sourceDeckId: DECK, userId: 'u' as UserId, templates: ['recall'] });
    expect((await ctx.decks.findAll()).map((d) => d.id)).toEqual([fork.id]);
    expect(await ctx.cards.findByDeck(fork.id)).toHaveLength(3);
  });
});

describe('GetAgenda', () => {
  const plan = {
    id: 'p1' as TrainingPlanId,
    name: 'Kanji',
    deckIds: [DECK],
    weekdays: [0 as const],
    time: '19:00',
    durationMinutes: 20,
    remindBeforeMinutes: null,
  };

  it('mostra situação do dia e o próximo treino', async () => {
    await ctx.plans.save(plan);
    const agenda = () => new GetAgenda(ctx).execute();
    expect((await agenda()).sessions).toMatchObject([{ status: 'upcoming' }]);
    expect((await agenda()).next?.at).toEqual(new Date(2026, 11, 20, 19, 0));
    ctx.clock.set(new Date(2026, 11, 20, 20, 0));
    expect((await agenda()).sessions).toMatchObject([{ status: 'missed' }]);
    await add();
    const [first] = await session();
    await new AnswerCard(ctx).execute({ cardId: first!.card.id, rating: 'good', durationMs: 1 });
    expect((await agenda()).sessions).toMatchObject([{ status: 'done' }]);
  });
});

describe('regras puras', () => {
  const at = (day: number) => new Date(2026, 11, day, 12);

  it('sequência sobrevive ao dia em aberto e quebra com um dia pulado', () => {
    expect(studyStreak([at(18), at(19)], at(20))).toBe(2);
    expect(studyStreak([at(17), at(18)], at(20))).toBe(0);
  });

  it('repete na sessão só o que está aprendendo e vence logo', async () => {
    await add();
    const [card] = await ctx.cards.findByDeck(DECK);
    const srs = { ...card!.srs, phase: 'learning' as const, due: new Date(at(20).getTime() + 60_000) };
    expect(shouldRepeatInSession({ ...card!, srs }, at(20))).toBe(true);
    expect(shouldRepeatInSession({ ...card!, srs: { ...srs, phase: 'review' } }, at(20))).toBe(false);
  });
});
