import type { DeckCategory, DeckId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

export interface DeckDraft {
  title: string;
  description: string;
  category: DeckCategory;
}

const EMPTY: DeckDraft = { title: '', description: '', category: 'vocabulary' };

/** Novo deck ou, com `id`, edição de um que já é do usuário. */
export function useDeckForm(id?: DeckId) {
  const { getDeckNotes, saveDeck, deleteDeck } = useServices();
  const load = useCallback(async (): Promise<DeckDraft> => {
    if (!id) return EMPTY;
    const { title, description, category } = (await getDeckNotes.execute(id, LOCAL_USER_ID)).deck;
    return { title, description, category };
  }, [getDeckNotes, id]);
  const { data: initial, error } = useAsyncData(load);
  const [changes, setChanges] = useState<Partial<DeckDraft>>({});
  const action = useAction();
  const draft = initial ? { ...initial, ...changes } : null;

  return {
    draft,
    patch: (p: Partial<DeckDraft>) => setChanges((c) => ({ ...c, ...p })),
    /** Devolve o deck salvo, ou null se falhar. */
    save: () => action.run(async () => (draft ? saveDeck.execute({ ...draft, id, userId: LOCAL_USER_ID }) : null)),
    remove: async () =>
      (await action.run(async () => {
        if (id) await deleteDeck.execute(id, LOCAL_USER_ID);
        return true;
      })) ?? false,
    busy: action.busy,
    error: action.error ?? error,
  };
}
