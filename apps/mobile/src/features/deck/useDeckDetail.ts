import type { CardTemplate, DeckDetail, DeckId, NewCardScope } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

/** Já adicionado, o deck oferece os modos em uso; antes disso, tudo que o conteúdo permite. */
function modesOf(detail: DeckDetail | null) {
  if (!detail) return { offered: [], missing: [], suggested: [] };
  const { available, templates, overview } = detail;
  return {
    offered: overview ? templates : available,
    missing: overview ? available.filter((t) => !templates.includes(t)) : [],
    suggested: available.filter((t) => templates.includes(t)),
  };
}

export function useDeckDetail(deckId: DeckId) {
  const { getDeckDetail, addCatalogDeck, addStudyMode, forkDeck, setNewCardScope } = useServices();
  const [chosen, setChosen] = useState<CardTemplate[] | null>(null);
  const [studyPick, setStudyPick] = useState<CardTemplate | null>(null);
  const { run, error: actionError, busy } = useAction();

  const load = useCallback(() => getDeckDetail.execute(deckId), [getDeckDetail, deckId]);
  const { data: detail, error, reload } = useAsyncData(load);

  const { offered, missing, suggested } = modesOf(detail);
  const selected = chosen ?? suggested;
  const studyMode = offered.find((t) => t === studyPick) ?? offered[0] ?? null;

  const toggleMode = (mode: CardTemplate, on: boolean) =>
    setChosen(offered.filter((t) => (t === mode ? on : selected.includes(t))));

  /** Devolve o modo com que a sessão deve começar, ou null se falhar. */
  const add = () =>
    run(async () => {
      await addCatalogDeck.execute(deckId, selected);
      await reload();
      return selected[0] ?? null;
    });

  /** Liga outro modo num deck já adicionado e o deixa escolhido para a sessão. */
  const addMode = (mode: CardTemplate) =>
    run(async () => {
      await addStudyMode.execute(deckId, mode);
      await reload();
      setStudyPick(mode);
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
    reload,
    error: actionError ?? error,
    busy,
    offered,
    missing,
    addMode,
    selected,
    toggleMode,
    studyMode,
    pickStudyMode: setStudyPick,
    add,
    createMyVersion,
    setNewScope,
  };
}
