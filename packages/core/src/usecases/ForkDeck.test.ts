import { describe, expect, it } from 'vitest';
import { canEdit } from '../decks/Deck';
import type { UserId } from '../shared/ids';
import { aDeckPackage, makeTestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';
import { AnswerCard } from './AnswerCard';
import { ForkDeck } from './ForkDeck';

const user = 'user-1' as UserId;

async function setup() {
  const pkg = aDeckPackage(2);
  const ctx = makeTestContext([pkg]);
  const source = await new AddCatalogDeck(ctx).execute(pkg.deck.id);
  const [first] = await ctx.cards.findByDeck(source.id);
  await new AnswerCard(ctx).execute({ cardId: first!.id, rating: 'good', durationMs: 1000 });
  return { ctx, source };
}

describe('ForkDeck', () => {
  it('cria uma cópia privada e editável ligada ao original', async () => {
    const { ctx, source } = await setup();

    const fork = await new ForkDeck(ctx).execute({ sourceDeckId: source.id, userId: user });

    expect(fork.id).not.toBe(source.id);
    expect(fork.visibility).toBe('private');
    expect(fork.origin).toEqual({ kind: 'fork', parentDeckId: source.id, parentVersion: source.version });
    expect(canEdit(fork, user)).toBe(true);
    expect(canEdit(source, user)).toBe(false);
  });

  it('copia notas com novo GUID e referência à nota de origem', async () => {
    const { ctx, source } = await setup();
    const fork = await new ForkDeck(ctx).execute({ sourceDeckId: source.id, userId: user });

    const [original] = await ctx.notes.findByDeck(source.id);
    const copies = await ctx.notes.findByDeck(fork.id);
    expect(copies).toHaveLength(2);
    expect(copies[0]!.guid).not.toBe(original!.guid);
    expect(copies[0]!.sourceNoteId).toBe(original!.id);

    const noteIds = new Set(copies.map((n) => n.id));
    const cards = await ctx.cards.findByDeck(fork.id);
    expect(cards.every((c) => noteIds.has(c.noteId))).toBe(true);
  });

  it('mantém o progresso por padrão e reinicia quando pedido', async () => {
    const { ctx, source } = await setup();
    const useCase = new ForkDeck(ctx);

    const kept = await useCase.execute({ sourceDeckId: source.id, userId: user });
    const reset = await useCase.execute({ sourceDeckId: source.id, userId: user, keepProgress: false });

    const phases = async (id: typeof kept.id) => (await ctx.cards.findByDeck(id)).map((c) => c.srs.phase);
    expect(await phases(kept.id)).toContain('review');
    expect(await phases(reset.id)).not.toContain('review');
  });
});
