import { AddCatalogDeck, LogImmersion, type DeckId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useProfile } from './useProfile';

describe('useProfile', () => {
  it('mostra o histórico real e troca de modo e de período', async () => {
    const ctx = newContext();
    await new AddCatalogDeck(ctx).execute('deck-n5' as DeckId, ['recognition', 'recall']);
    await new LogImmersion(ctx).execute({ kind: 'anime', title: 'Obra', minutes: 30, comprehension: 'most' });
    const { result } = await renderServiceHook(useProfile, ctx);

    await waitFor(() => expect(result.current?.data).toBeTruthy());
    expect(result.current.data?.summary.week).toEqual({ totalMinutes: 30, goalMinutes: 60 });
    expect(result.current.data?.evolution).toMatchObject({ template: 'recognition', period: 'month' });

    await act(async () => result.current.pickMode('recall'));
    await waitFor(() => expect(result.current.data?.evolution.template).toBe('recall'));
    await act(async () => result.current.pickPeriod('year'));
    await waitFor(() => expect(result.current.data?.evolution.bars).toHaveLength(4));
  });
});
