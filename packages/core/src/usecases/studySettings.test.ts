import { describe, expect, it } from 'vitest';
import type { DeckId } from '../shared/ids';
import { aDeckPackage, makeTestContext } from '../testing';
import { AddCatalogDeck } from './AddCatalogDeck';
import { GetDeckDetail } from './GetDeckDetail';
import { GetDeckOverviews } from './GetDeckOverviews';
import { GetStudySession } from './GetStudySession';
import { GetStudySettings, SetStudySettings } from './StudySettings';

const [FIRST, SECOND] = ['deck-n5', 'outro'] as DeckId[] as [DeckId, DeckId];

function other() {
  const pkg = aDeckPackage(20);
  const notes = pkg.notes.map((n) => ({ ...n, id: `outro-${n.id}` as typeof n.id, deckId: SECOND }));
  return { ...pkg, deck: { ...pkg.deck, id: SECOND }, notes };
}

describe('cards novos por dia', () => {
  it('começa em 10 e vale para os decks que já existem e os que entrarem depois', async () => {
    const ctx = makeTestContext([aDeckPackage(20), other()]);
    const session = async () => (await new GetStudySession(ctx).execute({ template: 'recognition' })).length;
    await new AddCatalogDeck(ctx).execute(FIRST);
    expect(await new GetStudySettings(ctx).execute()).toEqual({ newPerDay: 10 });
    expect(await session()).toBe(10);

    await new SetStudySettings(ctx).execute({ newPerDay: 15 });
    expect(await session()).toBe(15);

    await new AddCatalogDeck(ctx).execute(SECOND);
    expect(await session()).toBe(30);
    const overviews = await new GetDeckOverviews(ctx).execute();
    expect(overviews.map((o) => o.today.recognition?.newCards)).toEqual([15, 15]);
  });

  it('o detalhe mostra o limite, com o deck no aparelho ou só no catálogo', async () => {
    const ctx = makeTestContext([aDeckPackage(20), other()]);
    await new AddCatalogDeck(ctx).execute(FIRST);
    await new SetStudySettings(ctx).execute({ newPerDay: 5 });
    const detail = new GetDeckDetail({ ...ctx, overviews: new GetDeckOverviews(ctx) });
    expect(await detail.execute(FIRST)).toMatchObject({ newPerDay: 5, overview: { today: { recognition: { newCards: 5 } } } });
    expect(await detail.execute(SECOND)).toMatchObject({ newPerDay: 5, overview: null });
  });

  it.each([0, -1, 2.5, 101, Number.NaN])('recusa %s e mantém o anterior', async (newPerDay) => {
    const ctx = makeTestContext();
    await expect(new SetStudySettings(ctx).execute({ newPerDay })).rejects.toMatchObject({ code: 'invalid_limit' });
    expect(await ctx.studySettings.load()).toBeNull();
  });
});
