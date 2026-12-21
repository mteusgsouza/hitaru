import { AddCatalogDeck, ForkDeck, type DeckId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useMyDecks } from './useMyDecks';

describe('useMyDecks', () => {
  it('separa os decks que são meus', async () => {
    const ctx = newContext();
    await new AddCatalogDeck(ctx).execute('deck-n5' as DeckId);
    await new ForkDeck(ctx).execute({ sourceDeckId: 'deck-n5' as DeckId, userId: LOCAL_USER_ID });
    const { result } = await renderServiceHook(useMyDecks, ctx);
    await waitFor(() => expect(result.current?.decks).toHaveLength(2));
    await act(async () => result.current.setTab('mine'));
    expect(result.current.decks?.map((d) => d.deck.ownerId)).toEqual([LOCAL_USER_ID]);
  });
});
