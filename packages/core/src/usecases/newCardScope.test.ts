import { beforeEach, describe, expect, it } from 'vitest';
import { dueTotal } from '../progress/DeckOverview';
import type { DeckId } from '../shared/ids';
import { aDeckPackage, makeTestContext, type TestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';
import { AnswerCard } from './AnswerCard';
import { GetDeckOverviews } from './GetDeckOverviews';
import { GetStudySession } from './GetStudySession';
import { SetNewCardScope } from './SetNewCardScope';

const DECK = 'deck-n5' as DeckId;
let ctx: TestContext;

beforeEach(async () => {
  const pkg = aDeckPackage(3);
  pkg.deck.limits = { ...pkg.deck.limits, newPerDay: 2 };
  ctx = makeTestContext([pkg]);
  await new AddCatalogDeck(ctx).execute(DECK);
});

const session = (template: 'recognition' | 'writing') => new GetStudySession(ctx).execute({ template });
const overview = async () => (await new GetDeckOverviews(ctx).execute())[0]!;

async function studyRecognition() {
  for (const { card } of await session('recognition')) {
    await new AnswerCard(ctx).execute({ cardId: card.id, rating: 'easy', durationMs: 1 });
  }
}

describe('limite de cards novos', () => {
  it('por padrão, cada modo tem o seu', async () => {
    expect(dueTotal(await overview())).toBe(4);
    await studyRecognition();
    expect(await session('recognition')).toHaveLength(0);
    expect(await session('writing')).toHaveLength(2);
  });

  it('por deck, os modos dividem o mesmo limite', async () => {
    await new SetNewCardScope(ctx).execute(DECK, 'deck');
    expect(dueTotal(await overview())).toBe(2);
    await studyRecognition();
    expect(await session('writing')).toHaveLength(0);
  });

  it('avisa se o deck não está no dispositivo', async () => {
    await expect(new SetNewCardScope(ctx).execute('x' as DeckId, 'deck')).rejects.toThrow('não encontrado');
  });
});
