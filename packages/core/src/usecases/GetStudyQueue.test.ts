import { describe, expect, it } from 'vitest';
import { aDeckPackage, makeTestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';
import { AnswerCard } from './AnswerCard';
import { GetStudyQueue } from './GetStudyQueue';

const DAY = 86_400_000;

describe('GetStudyQueue', () => {
  it('respeita o limite diário de cards novos já apresentados hoje', async () => {
    const pkg = aDeckPackage(5); // 10 cards novos
    const ctx = makeTestContext([pkg]);
    const deck = await new AddCatalogDeck(ctx).execute(pkg.deck.id);
    const limits = { newPerDay: 4, newScope: 'mode' as const, reviewsPerDay: 100 };
    const queue = new GetStudyQueue(ctx);

    const first = await queue.execute([deck.id], limits);
    expect(first.newCards).toHaveLength(4);

    await new AnswerCard(ctx).execute({ cardId: first.newCards[0]!.id, rating: 'good', durationMs: 500 });
    const second = await queue.execute([deck.id], limits);
    expect(second.newCards).toHaveLength(3);
  });

  it('inclui revisões vencidas ordenadas pelo vencimento', async () => {
    const pkg = aDeckPackage(2);
    const ctx = makeTestContext([pkg]);
    const deck = await new AddCatalogDeck(ctx).execute(pkg.deck.id);
    const [a, b] = await ctx.cards.findByDeck(deck.id);
    const answer = new AnswerCard(ctx);
    await answer.execute({ cardId: a!.id, rating: 'easy', durationMs: 1 }); // +7 dias
    await answer.execute({ cardId: b!.id, rating: 'hard', durationMs: 1 }); // +1 dia

    ctx.clock.set(new Date(ctx.clock.now().getTime() + 10 * DAY));
    const { reviews } = await new GetStudyQueue(ctx).execute([deck.id]);

    expect(reviews.map((c) => c.id)).toEqual([b!.id, a!.id]);
  });
});
