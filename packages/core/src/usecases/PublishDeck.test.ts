import { describe, expect, it } from 'vitest';
import { createOriginalDeck } from '../decks/deckFactory';
import { ForbiddenError } from '../shared/errors';
import type { DeckId, UserId } from '../shared/ids';
import { makeTestContext } from '../testing';
import { PublishDeck } from './PublishDeck';

const owner = 'user-1' as UserId;

async function setup() {
  const ctx = makeTestContext();
  const deck = createOriginalDeck({ id: 'mine' as DeckId, ownerId: owner, title: ' Viagem ', now: ctx.clock.now() });
  await ctx.decks.save(deck);
  return { ctx, deck };
}

describe('PublishDeck', () => {
  it('torna o deck público e envia ao catálogo', async () => {
    const { ctx, deck } = await setup();

    const published = await new PublishDeck(ctx).execute({ deckId: deck.id, userId: owner, templates: ['recognition'] });

    expect(published.visibility).toBe('public');
    expect(published.title).toBe('Viagem');
    expect(ctx.catalog.published).toHaveLength(1);
  });

  it('incrementa a versão ao republicar', async () => {
    const { ctx, deck } = await setup();
    const useCase = new PublishDeck(ctx);
    const input = { deckId: deck.id, userId: owner, templates: ['recognition' as const] };

    await useCase.execute(input);
    const second = await useCase.execute(input);

    expect(second.version).toBe(2);
  });

  it('impede publicar deck de outra pessoa', async () => {
    const { ctx, deck } = await setup();
    const other = 'user-2' as UserId;

    await expect(
      new PublishDeck(ctx).execute({ deckId: deck.id, userId: other, templates: [] }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});
