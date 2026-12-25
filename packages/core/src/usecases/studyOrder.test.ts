import { beforeEach, describe, expect, it } from 'vitest';
import { requeue } from '../review/session';
import type { DeckId } from '../shared/ids';
import { aDeckPackage, makeTestContext, type TestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';
import { AnswerCard } from './AnswerCard';
import { GetStudySession } from './GetStudySession';

const DAY = 86_400_000;
const DECK = 'deck-n5' as DeckId;
const IN_ORDER = [1, 2, 3, 4].map((n) => `note-${n}`);
/** O sorteio mais baixo possível: [1, 2, 3, 4] vira [2, 3, 4, 1]. */
const lowest = () => 0;
const ROTATED = [2, 3, 4, 1].map((n) => `note-${n}`);

let ctx: TestContext;

beforeEach(async () => {
  ctx = makeTestContext([aDeckPackage(4)]);
  await new AddCatalogDeck(ctx).execute(DECK);
});

async function session(template: 'recognition' | 'writing' = 'recognition') {
  const items = await new GetStudySession({ ...ctx, random: lowest }).execute({ template });
  return items.map((i) => i.card);
}

async function answerAll(count = 4) {
  for (const card of (await session()).slice(0, count)) {
    await new AnswerCard(ctx).execute({ cardId: card.id, rating: 'good', durationMs: 1 });
  }
}

describe('ordem da sessão', () => {
  it('apresenta os cards novos na ordem do deck', async () => {
    expect((await session()).map((c) => c.noteId)).toEqual(IN_ORDER);
  });

  it('embaralha as revisões, que venceriam na ordem em que foram respondidas', async () => {
    await answerAll();
    ctx.clock.set(new Date(ctx.clock.now().getTime() + 4 * DAY));
    expect((await session()).map((c) => c.noteId)).toEqual(ROTATED);
  });

  it('em outro modo, embaralha os já vistos e mantém a ordem dos inéditos', async () => {
    await answerAll(2);
    expect((await session('writing')).map((c) => c.noteId)).toEqual(['note-2', 'note-1', 'note-3', 'note-4']);
  });
});

/** Responde a fila toda; cada card volta uma vez. Devolve a ordem em que apareceram. */
function play(size: number, random: () => number): number[] {
  let items = Array.from({ length: size }, (_, i) => i);
  const seen = new Set<number>();
  for (let index = 0; index < items.length; index++) {
    const item = items[index]!;
    if (!seen.has(item)) items = requeue({ items, fresh: size, index }, item, random);
    seen.add(item);
  }
  return items;
}

describe('requeue', () => {
  it('termina a primeira passada em ordem e repete cada card uma vez', () => {
    const shown = play(10, Math.random);
    expect(shown.slice(0, 10)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect([...shown.slice(10)].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it.each([['o mais baixo', () => 0], ['do meio', () => 0.5]])('não refaz a sequência com o sorteio %s', (_, random) => {
    const repeats = play(10, random).slice(10);
    expect(repeats.filter((n, i) => n === repeats[i - 1]! + 1).length).toBeLessThan(9);
  });

  it('deixa passar outros dois cards antes de repetir, se houver', () => {
    for (const random of [() => 0, Math.random, () => 0.999]) {
      const shown = play(10, random);
      for (let n = 0; n < 10; n++) expect(shown.lastIndexOf(n) - shown.indexOf(n)).toBeGreaterThan(2);
    }
    expect(requeue({ items: ['a', 'b'], fresh: 2, index: 0 }, 'a', () => 0)).toEqual(['a', 'b', 'a']);
    expect(requeue({ items: ['a'], fresh: 1, index: 0 }, 'a', () => 0)).toEqual(['a', 'a']);
  });
});
