import { AddCatalogDeck, DEFAULT_LIMITS, createOriginalDeck, type DeckId, type DeckPackage, type UserId } from '@hitaru/core';
import { aNote, makeTestContext } from '@hitaru/core/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { SupabaseCatalog } from './SupabaseCatalog';
import { openPostgres } from './testing/postgres';

const ana = '00000000-0000-4000-8000-000000000001';
const bia = '00000000-0000-4000-8000-000000000002';
const id = 'deck-da-ana' as DeckId;

let server: Awaited<ReturnType<typeof openPostgres>>;
const as = (user: string | null) => new SupabaseCatalog(server.clientOf(user));

beforeAll(async () => {
  server = await openPostgres();
});
afterAll(() => server.db.close());
beforeEach(async () => {
  await server.db.exec('delete from public.catalog_decks; delete from auth.users');
  await server.addUser(ana);
  await server.addUser(bia);
});

function aPackage(overrides: Partial<DeckPackage['deck']> = {}): DeckPackage {
  const now = new Date();
  const base = createOriginalDeck({ id, ownerId: 'local' as UserId, title: 'Viagem', category: 'vocabulary', tags: ['n5'], now });
  const deck = { ...base, limits: { ...DEFAULT_LIMITS, reviewsPerDay: 99 }, ...overrides };
  const [first, second] = [aNote(deck.id, 1, '駅'), aNote(deck.id, 2, '水')];
  first.fields.extra = { example: '駅はどこですか。' };
  return { deck, notes: [first, second], templates: ['recognition', 'recall', 'listening'] };
}

const withNote = (change: object): DeckPackage => {
  const pkg = aPackage();
  return { ...pkg, notes: [{ ...pkg.notes[0]!, fields: { ...pkg.notes[0]!.fields, ...change } }] };
};

describe('publicar e baixar', () => {
  it('o deck publicado aparece para quem não tem conta, com o autor', async () => {
    expect(await as(ana).publish(aPackage(), 'Yuki')).toBe(1);
    expect(await as(null).search({})).toEqual({
      complete: true,
      next: null,
      decks: [{ id, title: 'Viagem', description: '', category: 'vocabulary', official: false, authorName: 'Yuki', cardCount: 2, version: 1 }],
    });
    const pkg = await as(null).download(id);
    expect(pkg).toMatchObject({ authorName: 'Yuki', templates: ['recognition', 'recall', 'listening'] });
    expect(pkg.deck).toMatchObject({ ownerId: ana, visibility: 'public', origin: { kind: 'original' }, limits: DEFAULT_LIMITS });
    expect(pkg.notes.map((n) => n.fields)).toEqual(aPackage().notes.map((n) => n.fields));
  });

  it('um deck da comunidade não substitui as notas de outro no aparelho', async () => {
    const ctx = { ...makeTestContext(), catalog: as(bia) };
    const mine = aNote('meu' as DeckId, 1, '私');
    await ctx.notes.saveMany([mine]);
    await as(ana).publish(aPackage(), 'Yuki');
    await new AddCatalogDeck(ctx).execute(id);
    expect(await ctx.notes.findByDeck('meu' as DeckId)).toEqual([mine]);
    expect(await ctx.notes.findByDeck(id)).toHaveLength(2);
  });

  it('filtra por texto, autor, categoria, etiqueta e oficiais', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    const count = async (query: object) => (await as(null).search(query)).decks.length;
    expect(await count({ text: ' VIAG' })).toBe(1);
    expect(await count({ text: 'yuki' })).toBe(1);
    expect(await count({ text: '%' })).toBe(0);
    expect(await count({ category: 'vocabulary', tag: 'n5' })).toBe(1);
    expect(await count({ category: 'kana' })).toBe(0);
    expect(await count({ tag: 'n4' })).toBe(0);
    expect(await count({ officialOnly: true })).toBe(0);
  });

  it('entrega o catálogo em páginas', async () => {
    const names = ['a', 'b', 'c'].map((n) => `deck-${n}` as DeckId);
    for (const deckId of names) await as(ana).publish(aPackage({ id: deckId }), 'Yuki');
    const paged = new SupabaseCatalog(server.clientOf(null), undefined, 2);
    const first = await paged.search({});
    const second = await paged.search({ offset: first.next! });
    expect([first.decks.length, first.next, second.decks.length, second.next]).toEqual([2, 2, 1, null]);
    expect([...first.decks, ...second.decks].map((d) => d.id).sort()).toEqual(names);
  });

  it('diz a versão atual só do que está no catálogo', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    await as(ana).publish(aPackage(), 'Yuki');
    expect(await as(null).latestVersion(id)).toBe(2);
    await as(ana).unpublish(id);
    expect(await as(null).latestVersion(id)).toBeNull();
  });

  it('republicar troca o conteúdo e soma a versão', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    expect(await as(ana).publish(aPackage({ title: 'Kyoto' }), 'Ana Y')).toBe(2);
    expect((await as(null).search({})).decks).toMatchObject([{ title: 'Kyoto', version: 2, authorName: 'Ana Y' }]);
    expect(await as(ana).authorName()).toBe('Ana Y');
    expect(await as(bia).authorName()).toBeNull();
  });

  it('o autor tira do catálogo e pode voltar', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    await as(bia).unpublish(id);
    expect((await as(null).search({})).decks).toHaveLength(1);
    await as(ana).unpublish(id);
    expect((await as(null).search({})).decks).toEqual([]);
    await expect(as(null).download(id)).rejects.toMatchObject({ code: 'not_found' });
    expect(await as(ana).publish(aPackage(), 'Yuki')).toBe(2);
  });
});

describe('regras do servidor', () => {
  it('sem conta não publica, e só o dono mexe no deck', async () => {
    await expect(as(null).publish(aPackage(), 'Yuki')).rejects.toMatchObject({ code: '42501' });
    await as(ana).publish(aPackage(), 'Yuki');
    await expect(as(bia).publish(aPackage({ title: 'Tomado' }), 'Bia')).rejects.toMatchObject({ code: 'HT003' });
    expect((await as(null).search({})).decks[0]?.title).toBe('Viagem');
  });

  it('nome de autor repetido ou que imita o app é recusado', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    const other = aPackage({ id: 'deck-da-bia' as DeckId });
    for (const name of ['yuki', 'Equipe Hitaru', 'x', 'bia@exemplo.com']) {
      await expect(as(bia).publish(other, name)).rejects.toMatchObject({ code: 'HT002' });
    }
  });

  it.each([
    ['id reservado', aPackage({ id: 'official-kana' as DeckId })],
    ['sem título', aPackage({ title: ' ' })],
    ['categoria inventada', aPackage({ category: 'x' as 'kana' })],
    ['modo inventado', { ...aPackage(), templates: ['x' as 'recall'] }],
    ['sem notas', { ...aPackage(), notes: [] }],
    ['nota repetida', { ...aPackage(), notes: [aPackage().notes[0]!, aPackage().notes[0]!] }],
    ['texto que não é texto', withNote({ meaning: 7 })],
    ['campo faltando', withNote({ reading: undefined })],
    ['extra que não é texto', withNote({ extra: { example: { a: 1 } } })],
    ['expressão enorme', withNote({ expression: 'あ'.repeat(501) })],
  ])('recusa conteúdo inválido: %s', async (_, pkg) => {
    await expect(as(ana).publish(pkg, 'Yuki')).rejects.toMatchObject({ code: 'HT003' });
  });

  it('as tabelas e a moderação ficam fora do alcance do app', async () => {
    const forbidden = [
      'select * from public.catalog_decks', 'select * from public.catalog_authors', 'select * from public.deck_reports',
      'select * from public.open_deck_reports', `select public.take_down_deck('x', 'y')`, `select public.dismiss_deck_reports('x')`,
      `select public.save_catalog_author('${bia}', 'Outra')`,
    ];
    for (const user of [null, ana]) for (const sql of forbidden) await expect(server.as(user, sql)).rejects.toThrow(/permission denied/);
  });

  it('apagar a conta tira os decks dela', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    await server.db.query('delete from auth.users where id = $1', [ana]);
    expect((await as(null).search({})).decks).toEqual([]);
  });
});

describe('denúncias', () => {
  const open = async () => (await server.db.query('select reason, details, title, author from public.open_deck_reports')).rows;

  it('exige conta, guarda uma por pessoa e ignora a do próprio autor', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    await expect(as(null).report({ deckId: id, reason: 'spam', details: '' })).rejects.toMatchObject({ code: '42501' });
    await as(ana).report({ deckId: id, reason: 'spam', details: '' });
    await as(bia).report({ deckId: id, reason: 'spam', details: '' });
    await as(bia).report({ deckId: id, reason: 'copyright', details: 'Obra X' });
    expect(await open()).toEqual([{ reason: 'copyright', details: 'Obra X', title: 'Viagem', author: 'Yuki' }]);
  });

  it('removido pela moderação, sai do catálogo e o autor não consegue voltar', async () => {
    await as(ana).publish(aPackage(), 'Yuki');
    await as(bia).report({ deckId: id, reason: 'offensive', details: '' });
    await server.db.query(`select public.take_down_deck($1, 'ofensivo')`, [id]);
    expect(await open()).toEqual([]);
    expect((await as(null).search({})).decks).toEqual([]);
    await as(ana).unpublish(id);
    await expect(as(ana).publish(aPackage(), 'Yuki')).rejects.toThrow('removido pela moderação');
  });
});

it('servidor que não responde vira falta de conexão', async () => {
  const stuck = new SupabaseCatalog({ rpc: () => new Promise(() => {}) }, 10);
  await expect(stuck.search({})).rejects.toMatchObject({ code: 'offline' });
});
