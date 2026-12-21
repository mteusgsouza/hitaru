import { describe, expect, it } from 'vitest';
import { aDeckPackage, makeTestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';

describe('AddCatalogDeck', () => {
  it('baixa o deck e cria um card por nota × modo de estudo', async () => {
    const pkg = aDeckPackage(3);
    const ctx = makeTestContext([pkg]);

    const deck = await new AddCatalogDeck(ctx).execute(pkg.deck.id);

    expect(deck.id).toBe(pkg.deck.id);
    expect(await ctx.notes.findByDeck(deck.id)).toHaveLength(3);
    const cards = await ctx.cards.findByDeck(deck.id);
    expect(cards).toHaveLength(6);
    expect(cards.every((c) => c.srs.phase === 'new')).toBe(true);
  });

  it('é idempotente: adicionar duas vezes não duplica cards', async () => {
    const pkg = aDeckPackage(2);
    const ctx = makeTestContext([pkg]);
    const useCase = new AddCatalogDeck(ctx);

    await useCase.execute(pkg.deck.id);
    await useCase.execute(pkg.deck.id);

    expect(await ctx.cards.findByDeck(pkg.deck.id)).toHaveLength(4);
  });
});
