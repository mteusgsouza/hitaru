import type { DeckId } from '@hitaru/core';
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

  it('diz de que filtro são os resultados na tela enquanto os novos não chegam', async () => {
    const ctx = newContext();
    const { result } = await renderServiceHook(useCatalogSearch, ctx);
    await waitFor(() => expect(result.current?.results).toHaveLength(1));

    let answer = () => {};
    ctx.catalog.search = () => new Promise((resolve) => (answer = () => resolve({ decks: [], complete: true, next: null })));
    await act(async () => result.current.setCategory('kana'));
    expect(result.current).toMatchObject({ category: 'kana', shownCategory: null });
    expect(result.current.results).toHaveLength(1);
    await act(async () => answer());
    expect(result.current).toMatchObject({ shownCategory: 'kana', results: [] });
  });

  it('mostra mais decks e volta à primeira página em outra busca', async () => {
    const ctx = newContext();
    const [deck] = (await ctx.catalog.search({})).decks;
    ctx.catalog.search = async ({ offset = 0 } = {}) => ({
      decks: [{ ...deck!, id: `deck-${offset}` as DeckId }], complete: true, next: offset < 2 ? offset + 1 : null,
    });
    const { result } = await renderServiceHook(useCatalogSearch, ctx);
    const ids = () => result.current?.results?.map((r) => r.id);
    await waitFor(() => expect(ids()).toEqual(['deck-0']));
    await act(async () => result.current.showMore!());
    await waitFor(() => expect(ids()).toEqual(['deck-0', 'deck-1']));
    await act(async () => result.current.showMore!());
    await waitFor(() => expect(ids()).toHaveLength(3));
    expect(result.current.showMore).toBeNull();
    await act(async () => result.current.setCategory('kana'));
    await waitFor(() => expect(ids()).toEqual(['deck-0']));
  });

  it('avisa quando faltam os decks da comunidade', async () => {
    const ctx = newContext();
    ctx.catalog.search = async () => ({ decks: [], complete: false, next: null });
    const { result } = await renderServiceHook(useCatalogSearch, ctx);
    await waitFor(() => expect(result.current?.partial).toBe(true));
  });
});
