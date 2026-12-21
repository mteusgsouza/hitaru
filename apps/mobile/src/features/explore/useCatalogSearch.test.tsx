import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useCatalogSearch } from './useCatalogSearch';

describe('useCatalogSearch', () => {
  it('filtra por categoria e marca o deck adicionado', async () => {
    const { result } = await renderServiceHook(useCatalogSearch, newContext());
    await waitFor(() => expect(result.current?.results).toHaveLength(1));

    await act(async () => result.current.setCategory('kana'));
    await waitFor(() => expect(result.current.results).toEqual([]));
    await act(async () => result.current.setCategory(null));
    await waitFor(() => expect(result.current.results).toHaveLength(1));

    await act(async () => result.current.add(result.current.results![0]!.id));
    expect(result.current.results?.[0]?.added).toBe(true);
  });
});
