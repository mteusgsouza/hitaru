import { AddCatalogDeck, type DeckId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useTodaySummary } from './useTodaySummary';

describe('useTodaySummary', () => {
  it('sem decks não há modo', async () => {
    const { result } = await renderServiceHook(useTodaySummary, newContext());
    await waitFor(() => expect(result.current?.data).toBeTruthy());
    expect(result.current.mode).toBeNull();
  });

  it('mostra a carga de um modo por vez', async () => {
    const ctx = newContext();
    await new AddCatalogDeck(ctx).execute('deck-n5' as DeckId, ['recognition', 'recall']);
    const { result } = await renderServiceHook(useTodaySummary, ctx);
    await waitFor(() => expect(result.current?.mode).toBeTruthy());
    expect(result.current.mode).toMatchObject({ template: 'recognition', newCards: 3, reviews: 0 });
    await act(async () => result.current.pickMode('recall'));
    expect(result.current.mode?.template).toBe('recall');
  });
});
