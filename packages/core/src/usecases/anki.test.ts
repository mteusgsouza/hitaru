import { describe, expect, it } from 'vitest';
import type { AnkiPackage } from '../anki/AnkiPackage';
import { aDeckPackage, ANKI_NOW, anAnkiPackage, makeTestContext, type TestContext } from '../testing';
import { ankiUser, answer, exported, importedDeck, importPackage } from '../testing/ankiScenario';
import { AddCatalogDeck } from './AddCatalogDeck';
import { AddStudyMode } from './AddStudyMode';
import { ExportAnkiDeck } from './ExportAnkiDeck';
import { ForkDeck } from './ForkDeck';
import { PreviewAnkiImport } from './PreviewAnkiImport';
import { PublishDeck } from './PublishDeck';

const userId = ankiUser;
const DAY = 86_400_000;

const sorted = (pkg: AnkiPackage) => ({
  ...pkg,
  mediaCount: 0,
  notes: [...pkg.notes].sort((a, b) => a.id - b.id),
  cards: [...pkg.cards].sort((a, b) => a.id - b.id),
  reviews: [...pkg.reviews].sort((a, b) => a.id - b.id),
});

describe('importar do Anki', () => {
  it('mostra o que entra antes de gravar', async () => {
    const ctx = makeTestContext();
    const preview = await new PreviewAnkiImport(ctx).execute(await ctx.ankiCodec.write(anAnkiPackage()));
    expect(preview).toMatchObject({ decks: [{ title: 'Japonês', noteCount: 2 }], cardCount: 5, reviewCount: 3, mediaCount: 2 });
    expect(await ctx.decks.findAll()).toEqual([]);
    await expect(new PreviewAnkiImport(ctx).execute(await ctx.ankiCodec.write({ ...anAnkiPackage(), cards: [] }))).rejects.toThrow('nenhum card');
  });

  it('cria um deck privado com conteúdo, modos e progresso', async () => {
    const { ctx, deck, cards, studied } = await importedDeck();
    expect(deck).toMatchObject({ title: 'Japonês', visibility: 'private', origin: { kind: 'imported' }, ownerId: userId });
    const [first] = await ctx.notes.findByDeck(deck.id);
    expect(first).toMatchObject({ guid: 'aB3$x', fields: { expression: '食べる', reading: 'たべる', meaning: 'comer & beber' } });
    expect(cards.map((c) => [c.template, c.srs.phase, c.suspended])).toEqual([
      ['recognition', 'review', false],
      ['recall', 'new', false],
      ['recognition', 'new', false],
      ['recall', 'new', true],
    ]);
    expect(studied).toMatchObject({ template: 'recognition', srs: { stability: 14.5, difficulty: 6.2, reps: 3, scheduledDays: 12 } });
    expect((await ctx.reviewLogs.findByDeck(deck.id)).map((l) => l.phaseBefore)).toEqual(['new', 'review']);
  });

  it('não pode ser publicado, nem por uma cópia', async () => {
    const { ctx, deck } = await importedDeck();
    const copy = await new ForkDeck(ctx).execute({ sourceDeckId: deck.id, userId });
    for (const { id } of [deck, copy]) {
      const publish = new PublishDeck(ctx).execute({ deckId: id, userId, templates: ['recognition'] });
      await expect(publish).rejects.toThrow('não podem ser publicados');
    }
  });

  it('repetir a importação não duplica nem volta o progresso atrás', async () => {
    const { ctx, deck, studied } = await importedDeck();
    const after = await answer(ctx, studied.id);
    const again = await importPackage(ctx, anAnkiPackage());

    expect(again).toMatchObject({ added: 0, matched: 2 });
    expect(await ctx.decks.findAll()).toHaveLength(1);
    expect(await ctx.notes.findByDeck(deck.id)).toHaveLength(2);
    expect(await ctx.cards.findByDeck(deck.id)).toHaveLength(4);
    expect(await ctx.cards.findById(studied.id)).toEqual(after);
    expect(await ctx.reviewLogs.findByDeck(deck.id)).toHaveLength(3);
  });

  it('traz o que foi estudado no Anki depois, e junta notas novas no mesmo deck', async () => {
    const { ctx, deck, studied } = await importedDeck();
    const pkg = anAnkiPackage();
    const card = pkg.cards[0]!;
    Object.assign(card, { mod: card.mod + 10, reps: 4, ivl: 40, due: card.due + 30, data: '{"s":41,"d":6}' });
    pkg.reviews.push({ ...pkg.reviews[1]!, id: ANKI_NOW.getTime() - DAY, ivl: 40 });
    pkg.notes.push({ ...pkg.notes[1]!, id: 1003, guid: 'nova' });
    pkg.cards.push({ ...pkg.cards[3]!, id: 2006, noteId: 1003 });

    expect(await importPackage(ctx, pkg)).toMatchObject({ added: 1, matched: 2 });
    expect(await ctx.decks.findAll()).toHaveLength(1);
    expect((await ctx.cards.findById(studied.id))?.srs).toMatchObject({ stability: 41, reps: 4, scheduledDays: 40 });
    expect(await ctx.reviewLogs.findByDeck(deck.id)).toHaveLength(3);
  });

  it('uma falha no meio não deixa nada gravado', async () => {
    const ctx = makeTestContext();
    const real = ctx.unitOfWork;
    const unitOfWork = {
      run: <T>(work: Parameters<typeof real.run<T>>[0]) =>
        real.run((tx) => {
          tx.anki.saveCards = async () => Promise.reject(new Error('disco cheio'));
          return work(tx);
        }),
    };
    await expect(importPackage({ ...ctx, unitOfWork } as unknown as TestContext, anAnkiPackage())).rejects.toThrow('disco cheio');
    expect(await ctx.decks.findAll()).toEqual([]);
    expect(await ctx.reviewLogs.listSince(new Date(0))).toEqual([]);
  });
});

describe('exportar para o Anki', () => {
  it('sem estudo no meio, devolve exatamente o que veio (até o card sem modo)', async () => {
    const { ctx, deck } = await importedDeck();
    expect(sorted(await exported(ctx, deck.id))).toEqual(sorted(anAnkiPackage()));
  });

  it('leva o estudo feito no app junto com o histórico antigo', async () => {
    const { ctx, deck, studied } = await importedDeck();
    await answer(ctx, studied.id);
    const pkg = sorted(await exported(ctx, deck.id));
    const original = sorted(anAnkiPackage());

    expect(pkg.notes).toEqual(original.notes);
    expect(pkg.cards.slice(1)).toEqual(original.cards.slice(1));
    expect(pkg.cards[0]).toMatchObject({ id: 2001, type: 2, reps: 4, factor: 2350, lapses: 1 });
    expect(pkg.reviews.filter((r) => r.id !== ANKI_NOW.getTime())).toEqual(original.reviews);
    expect(pkg.reviews.at(-1)).toMatchObject({ id: ANKI_NOW.getTime(), cardId: 2001, ease: 3, ivl: 3, time: 3000, type: 1 });
  });

  it('avisa dos modos que o tipo de nota original não tem', async () => {
    const { ctx, deck } = await importedDeck();
    await new AddStudyMode(ctx).execute(deck.id, 'speaking');
    const result = await new ExportAnkiDeck(ctx).execute(deck.id);
    expect(result).toMatchObject({ name: 'Japonês.apkg', cardCount: 5, skipped: 2 });
  });

  it('deck do app: um modelo por modo, e a volta reconhece tudo', async () => {
    const { ctx } = await importedDeck();
    const id = aDeckPackage().deck.id;
    await new AddCatalogDeck(ctx).execute(id);
    const [card] = await ctx.cards.findByDeck(id);
    await answer(ctx, card!.id);
    const pkg = await exported(ctx, id);
    expect(pkg.noteTypes.map((t) => t.name)).toEqual(['Hitaru']);
    expect(new Set(pkg.cards.map((c) => c.ord))).toEqual(new Set([0, 2]));
    expect(new Set([...pkg.cards, ...pkg.notes].map((x) => x.id)).size).toBe(pkg.cards.length + pkg.notes.length);

    // Os ids continuam os mesmos na próxima exportação.
    expect((await exported(ctx, id)).cards.map((c) => c.id)).toEqual(pkg.cards.map((c) => c.id));

    const other = makeTestContext();
    const { decks } = await importPackage(other, pkg);
    const copies = await other.cards.findByDeck(decks[0]!.id);
    expect(copies.map((c) => c.template).sort()).toEqual(['recognition', 'recognition', 'writing', 'writing']);
    expect(copies.find((c) => c.srs.reps === 1)?.srs.phase).toBe('review');
    expect((await other.notes.findByDeck(decks[0]!.id))[0]?.fields).toEqual((await ctx.notes.findByDeck(id))[0]?.fields);
  });
});
