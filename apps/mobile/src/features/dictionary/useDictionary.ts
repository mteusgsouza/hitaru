import type { DictionaryEntry } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';
import { useDebounced } from '@/shared/useDebounced';

/** As palavras do app aparecem logo, mas não a cada letra: a lista trocando sem parar atrapalha. */
const KNOWN_MS = 200;
/** A busca completa é um pedido pela internet: espera a digitação parar. */
const ONLINE_MS = 500;

const NONE: DictionaryEntry[] = [];

interface Answer {
  query: string;
  entries: DictionaryEntry[];
  complete?: boolean;
  similar?: DictionaryEntry[];
}

/** O que a tela mostra para o texto digitado; `answer` só existe quando é a resposta dele. */
function viewOf(query: string, answer: Answer | null, known: Answer | null, failed: boolean) {
  const shown = answer ?? known;
  if (!query || !shown) return { entries: NONE, similar: NONE, shownFor: '', searching: query !== '' && !failed, offline: false };
  return {
    entries: shown.entries,
    /** Só quando a busca não achou nada. */
    similar: answer?.similar ?? NONE,
    /** A busca que trouxe as palavras da tela: durante a digitação, ainda é a anterior. */
    shownFor: shown.query,
    searching: !answer && !failed,
    /** O dicionário online não respondeu. */
    offline: answer?.complete === false,
  };
}

export function useDictionary(initial = '') {
  const { searchDictionary } = useServices();
  const [text, setText] = useState(initial);
  const query = text.trim();
  const early = useDebounced(query, KNOWN_MS);
  const settled = useDebounced(query, ONLINE_MS);

  const loadKnown = useCallback(async () => ({ query: early, entries: await searchDictionary.known(early) }), [searchDictionary, early]);
  const loadAll = useCallback(async () => ({ query: settled, ...(await searchDictionary.execute(settled)) }), [searchDictionary, settled]);
  const known = useAsyncData(loadKnown);
  const all = useAsyncData(loadAll);

  // Uma resposta só vale para o texto que a pediu.
  const answer = all.data?.query === query ? all.data : null;
  const error = known.error ?? all.error;
  return { text, setText, error, ...viewOf(query, answer, known.data, all.error !== null) };
}
