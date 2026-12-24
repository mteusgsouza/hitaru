import type { DeckCategory, DeckId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage, useAsyncData } from '@/shared/useAsyncData';
import { useDebounced } from '@/shared/useDebounced';

/** Espera a digitação parar: cada busca é um pedido ao servidor. */
const TYPING_MS = 300;

/** Antes da primeira resposta. */
const NOTHING_YET = { results: null, category: null, complete: true, more: false };

export function useCatalogSearch() {
  const { searchCatalog, addCatalogDeck } = useServices();
  const [text, setText] = useState('');
  const query = useDebounced(text, TYPING_MS);
  const [category, setCategory] = useState<DeckCategory | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  // Outra busca volta à primeira página.
  const key = `${category ?? ''}/${query}`;
  const [shown, setShown] = useState({ key, pages: 1 });
  const pages = shown.key === key ? shown.pages : 1;

  const load = useCallback(
    async () => ({ category, ...(await searchCatalog.execute({ text: query, category: category ?? undefined }, pages)) }),
    [searchCatalog, query, category, pages],
  );
  const { data, error, reload } = useAsyncData(load);
  const shownPage = data ?? NOTHING_YET;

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
    results: shownPage.results,
    /** O filtro dos resultados que estão na tela: até os novos chegarem, ainda é o anterior. */
    shownCategory: shownPage.category,
    /** O servidor não respondeu: só os decks do app aparecem. */
    partial: !shownPage.complete,
    showMore: shownPage.more ? () => setShown({ key, pages: pages + 1 }) : null,
    error: addError ?? error,
  };
}
