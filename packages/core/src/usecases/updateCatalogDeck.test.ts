import { beforeEach, describe, expect, it } from 'vitest';
import type { DeckPackage } from '../catalog/CatalogGateway';
import type { DeckId, NoteId, UserId } from '../shared/ids';
import { aDeckPackage, makeTestContext, type TestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';
import { AnswerCard } from './AnswerCard';
import { SearchCatalog } from './SearchCatalog';
import { CheckDeckUpdate, UpdateCatalogDeck } from './UpdateCatalogDeck';

const me = 'local' as UserId;
const id = 'deck-n5' as DeckId;
let ctx: TestContext;

const offer = (version: number, change: (pkg: DeckPackage) => DeckPackage = (p) => p) => {
  const base = aDeckPackage(3);
  const pkg = change({ ...base, deck: { ...base.deck, version } });
  ctx.catalog.download = async () => pkg;
  ctx.catalog.latestVersion = async () => version;
};
const without = (noteId: string) => (pkg: DeckPackage) => ({ ...pkg, notes: pkg.notes.filter((n) => n.id !== noteId) });
const update = () => new UpdateCatalogDeck(ctx).execute(id, me);
const check = () => new CheckDeckUpdate(ctx).execute(id, me);
const cardsOf = async (noteId: string) => (await ctx.cards.findByDeck(id)).filter((c) => c.noteId === (noteId as NoteId));

beforeEach(async () => {
  ctx = makeTestContext([aDeckPackage(3)]);
  await new AddCatalogDeck(ctx).execute(id);
});

describe('atualizar um deck do catálogo', () => {
  it('avisa só quando há versão nova de um deck que não é meu', async () => {
    expect(await check()).toBe(false);
    offer(4);
    expect(await check()).toBe(true);
    ctx.catalog.latestVersion = async () => Promise.reject(new Error('sem rede'));
    expect(await check()).toBe(false);
    offer(4);
    await ctx.decks.save({ ...(await ctx.decks.findById(id))!, ownerId: me });
    expect(await check()).toBe(false);
    await expect(update()).rejects.toMatchObject({ code: 'forbidden' });
  });

  it('troca o conteúdo e soma itens, mantendo progresso, modos e limites', async () => {
    const [card] = await cardsOf('note-1');
    await new AnswerCard(ctx).execute({ cardId: card!.id, rating: 'good', durationMs: 1 });
    const answered = await ctx.cards.findById(card!.id);
    const deck = (await ctx.decks.findById(id))!;
    await ctx.decks.save({ ...deck, limits: { ...deck.limits, newScope: 'deck' } });

    offer(4, (pkg) => ({
      ...pkg,
      notes: [...aDeckPackage(4).notes].map((n) => (n.id === 'note-1' ? { ...n, fields: { ...n.fields, meaning: 'dia' } } : n)),
    }));
    expect(await update()).toMatchObject({ version: 4, limits: { newScope: 'deck' } });
    expect((await ctx.notes.findById('note-1' as NoteId))?.fields.meaning).toBe('dia');
    expect(await ctx.cards.findById(card!.id)).toEqual(answered);
    expect((await cardsOf('note-4')).map((c) => c.template)).toEqual(['recognition', 'writing']);
    expect(await check()).toBe(false);
  });

  it('o item retirado sai do estudo e volta com o progresso se o autor o devolver', async () => {
    const before = await cardsOf('note-2');
    offer(4, without('note-2'));
    await update();
    expect((await cardsOf('note-2')).every((c) => c.suspended)).toBe(true);
    expect(await ctx.notes.findByDeck(id)).toHaveLength(3);
    offer(5);
    await update();
    expect(await cardsOf('note-2')).toEqual(before);
    expect((await ctx.notes.findById('note-2' as NoteId))?.tags).toEqual([]);
  });
});

it('a busca junta as páginas pedidas sem repetir decks', async () => {
  const [deck] = (await ctx.catalog.search({})).decks;
  const page = (...ids: string[]) => ids.map((d) => ({ ...deck!, id: d as DeckId }));
  ctx.catalog.search = async ({ offset } = {}) =>
    offset ? { decks: page('b', 'c'), complete: true, next: null } : { decks: page('a', 'b'), complete: true, next: 2 };
  const search = async (pages: number) => {
    const { results, more } = await new SearchCatalog(ctx).execute({}, pages);
    return [results.map((r) => r.id).join(''), more];
  };
  expect(await search(1)).toEqual(['ab', true]);
  expect(await search(5)).toEqual(['abc', false]);
});
