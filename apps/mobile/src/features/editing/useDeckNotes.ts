import type { DeckId, Note } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';

const PAGE = 50;

const matches = ({ fields }: Note, query: string) =>
  [fields.expression, fields.reading, fields.meaning].some((text) => text.toLowerCase().includes(query));

/** Os itens de um deck do usuário, com busca; decks grandes aparecem aos poucos. */
export function useDeckNotes(deckId: DeckId) {
  const { getDeckNotes } = useServices();
  const load = useCallback(() => getDeckNotes.execute(deckId, LOCAL_USER_ID), [getDeckNotes, deckId]);
  const { data, error } = useAsyncData(load);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const wanted = query.trim().toLowerCase();
  const found = data?.notes.filter((n) => matches(n, wanted)) ?? [];
  return {
    deck: data?.deck ?? null,
    total: data?.notes.length ?? 0,
    notes: found.slice(0, limit),
    hidden: Math.max(0, found.length - limit),
    showMore: () => setLimit((n) => n + PAGE),
    query,
    setQuery: (text: string) => {
      setQuery(text);
      setLimit(PAGE);
    },
    error,
  };
}
