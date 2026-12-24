import { describe, expect, it } from 'vitest';
import { aDeckPackage, ANKI_NOW, anAnkiPackage } from '../testing';
import { answer, importedDeck } from '../testing/ankiScenario';
import { AddCatalogDeck } from './AddCatalogDeck';
import { SyncAnkiDeck } from './SyncAnkiDeck';

const DAY = 86_400_000;

describe('sincronizar com o Anki aberto', () => {
  async function connected() {
    const base = await importedDeck();
    const pkg = anAnkiPackage();
    for (const card of pkg.cards) {
      base.ctx.ankiClient.collection.set(card.id, { card, reviews: pkg.reviews.filter((r) => r.cardId === card.id) });
    }
    return { ...base, sync: () => new SyncAnkiDeck(base.ctx).execute(base.deck.id) };
  }

  it('envia o que foi estudado no app uma única vez', async () => {
    const { ctx, studied, sync } = await connected();
    await answer(ctx, studied.id);
    expect(await sync()).toEqual({ pulled: 0, pushed: 1, missing: 0 });
    expect(ctx.ankiClient.collection.get(2001)?.card).toMatchObject({ reps: 4, type: 2 });
    expect(await sync()).toEqual({ pulled: 0, pushed: 0, missing: 0 });
  });

  it('traz o que foi estudado no Anki e refaz a memória', async () => {
    const { ctx, studied, sync } = await connected();
    const there = ctx.ankiClient.collection.get(2001)!;
    const review = { ...there.reviews[1]!, id: ANKI_NOW.getTime() - DAY, ivl: 30 };
    const card = { ...there.card, mod: there.card.mod + 5, reps: 4, ivl: 30, data: '' };
    ctx.ankiClient.collection.set(2001, { card, reviews: [...there.reviews, review] });

    expect(await sync()).toEqual({ pulled: 1, pushed: 0, missing: 0 });
    expect((await ctx.cards.findById(studied.id))?.srs).toMatchObject({ reps: 4, scheduledDays: 30, stability: 14.5 });
  });

  it('com estudo dos dois lados, vale o mais recente e o histórico se junta', async () => {
    const { ctx, deck, studied, sync } = await connected();
    const there = ctx.ankiClient.collection.get(2001)!;
    const review = { ...there.reviews[1]!, id: ANKI_NOW.getTime() + DAY, ease: 1 };
    ctx.ankiClient.collection.set(2001, { card: { ...there.card, mod: there.card.mod + 5, ivl: 1 }, reviews: [...there.reviews, review] });
    await answer(ctx, studied.id);

    expect(await sync()).toEqual({ pulled: 1, pushed: 1, missing: 0 });
    expect((await ctx.cards.findById(studied.id))?.srs.scheduledDays).toBe(1);
    expect(ctx.ankiClient.collection.get(2001)?.card.ivl).toBe(1);
    expect(ctx.ankiClient.collection.get(2001)?.reviews).toHaveLength(4);
    expect(await ctx.reviewLogs.findByDeck(deck.id)).toHaveLength(4);
    expect(await sync()).toEqual({ pulled: 0, pushed: 0, missing: 0 });
  });

  it('num Anki que só recebe, não reenvia', async () => {
    const { ctx, studied, sync } = await connected();
    ctx.ankiClient.canPull = false;
    await answer(ctx, studied.id);
    expect(await sync()).toEqual({ pulled: 0, pushed: 1, missing: 0 });
    expect(await sync()).toEqual({ pulled: 0, pushed: 0, missing: 0 });
  });

  it('explica quando não dá para sincronizar', async () => {
    const { ctx, sync } = await connected();
    ctx.ankiClient.access = 'unreachable';
    await expect(sync()).rejects.toThrow('AnkiConnect');
    ctx.ankiClient.access = 'denied';
    await expect(sync()).rejects.toThrow('não autorizou');
    ctx.ankiClient.access = 'ready';
    const native = await new AddCatalogDeck(ctx).execute(aDeckPackage().deck.id);
    await expect(new SyncAnkiDeck(ctx).execute(native.id)).rejects.toThrow('Exporte este deck');
    await expect(new SyncAnkiDeck({ ...ctx, ankiClient: null }).execute(native.id)).rejects.toThrow('não tem um Anki');
    ctx.ankiClient.collection.delete(2002);
    expect((await sync()).missing).toBe(1);
  });
});
