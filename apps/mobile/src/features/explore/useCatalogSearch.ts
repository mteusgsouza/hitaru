import type { DeckCategory, DeckId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage, useAsyncData } from '@/shared/useAsyncData';

export function useCatalogSearch() {
  const { searchCatalog, addCatalogDeck } = useServices();
  const [text, setText] = useState('');
  const [category, setCategory] = useState<DeckCategory | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  const load = useCallback(
    () => searchCatalog.execute({ text, category: category ?? undefined }),
    [searchCatalog, text, category],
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

  return { text, setText, category, setCategory, results: data, error: addError ?? error, add };
}
