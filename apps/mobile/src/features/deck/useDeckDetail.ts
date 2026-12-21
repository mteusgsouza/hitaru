import type { CardTemplate, DeckId, NewCardScope } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage, useAsyncData } from '@/shared/useAsyncData';

/** Modos que já têm tela de estudo (os demais chegam na etapa 06). */
export const PLAYABLE_MODES: CardTemplate[] = ['recognition', 'recall'];

export function useDeckDetail(deckId: DeckId) {
  const { getDeckDetail, addCatalogDeck, forkDeck, setNewCardScope } = useServices();
  const [chosen, setChosen] = useState<CardTemplate[] | null>(null);
  const [studyPick, setStudyPick] = useState<CardTemplate | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => getDeckDetail.execute(deckId), [getDeckDetail, deckId]);
  const { data: detail, error, reload } = useAsyncData(load);

  const offered = (detail?.templates ?? []).filter((t) => PLAYABLE_MODES.includes(t));
  const selected = chosen ?? offered;
  const studyMode = offered.find((t) => t === studyPick) ?? offered[0] ?? null;

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    try {
      const result = await action();
      setActionError(null);
      return result;
    } catch (e) {
      setActionError(errorMessage(e));
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const toggleMode = (mode: CardTemplate, on: boolean) =>
    setChosen(offered.filter((t) => (t === mode ? on : selected.includes(t))));

  /** Devolve o modo com que a sessão deve começar, ou null se falhar. */
  const add = () =>
    run(async () => {
      await addCatalogDeck.execute(deckId, selected);
      await reload();
      return selected[0] ?? null;
    });

  const createMyVersion = () =>
    run(() => forkDeck.execute({ sourceDeckId: deckId, userId: LOCAL_USER_ID, templates: selected }));

  const setNewScope = (scope: NewCardScope) =>
    run(async () => {
      await setNewCardScope.execute(deckId, scope);
      await reload();
    });

  return {
    detail,
    error: actionError ?? error,
    busy,
    offered,
    selected,
    toggleMode,
    studyMode,
    pickStudyMode: setStudyPick,
    add,
    createMyVersion,
    setNewScope,
  };
}
