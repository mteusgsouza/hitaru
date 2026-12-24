import type { DeckCategory, DeckId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage, useAsyncData } from '@/shared/useAsyncData';
import { useDebounced } from '@/shared/useDebounced';

/** Espera a digitação parar: cada busca é um pedido ao servidor. */
const TYPING_MS = 300;

export function useCatalogSearch() {
  const { searchCatalog, addCatalogDeck } = useServices();
  const [text, setText] = useState('');
  const query = useDebounced(text, TYPING_MS);
  const [category, setCategory] = useState<DeckCategory | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  const load = useCallback(
    () => searchCatalog.execute({ text: query, category: category ?? undefined }),
    [searchCatalog, query, category],
  );
  const { data, error, reload } = useAsyncData(load);

  const add = useCallback(
    async (id: DeckId) => {
      try {
        await addCatalogDeck.execute(id);
        setAddError(null);
        await reload();
      } catch (e) {
        setAddError(errorMessage(e));
      }
    },
    [addCatalogDeck, reload],
  );

  return {
    text, setText, category, setCategory, add,
    results: data?.results ?? null,
    /** O servidor não respondeu: só os decks do app aparecem. */
    partial: data?.complete === false,
    error: addError ?? error,
  };
}
