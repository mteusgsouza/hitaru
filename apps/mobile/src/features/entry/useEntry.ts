import type { CapturedPhrase, CapturedPhraseId, Comprehension, DeckId, ImmersionEntryId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

/** Destino "criar um deck novo". */
export const NEW_DECK = 'new';
export type Target = DeckId | typeof NEW_DECK;

export type PhraseChange = Pick<CapturedPhrase, 'reading' | 'meaning'>;

export function useEntry(entryId: ImmersionEntryId) {
  const { getEntryDetail, capturePhrase, deletePhrase, logImmersion, createDeckFromEntry, clock } = useServices();
  const load = useCallback(() => getEntryDetail.execute(entryId, LOCAL_USER_ID), [getEntryDetail, entryId]);
  const { data: detail, error, reload } = useAsyncData(load);
  const [skipped, setSkipped] = useState<CapturedPhraseId[]>([]);
  const [chosen, setChosen] = useState<Target | null>(null);
  const action = useAction();

  const phrases = detail?.phrases ?? [];
  const selected = phrases.filter((p) => !p.noteId && !skipped.includes(p.id)).map((p) => p.id);
  const target: Target = chosen ?? detail?.linkedDeck?.id ?? NEW_DECK;

  /** Devolve true quando deu certo, já com a tela atualizada. */
  const change = async (work: () => Promise<unknown>) =>
    (await action.run(async () => {
      await work();
      await reload();
      return true;
    })) ?? false;

  /** Cria os cards e devolve o deck que os recebeu, ou null se falhar. */
  const createCards = () =>
    action.run(async () => {
      const deckId = target === NEW_DECK ? undefined : target;
      const deck = await createDeckFromEntry.execute({ entryId, phraseIds: selected, userId: LOCAL_USER_ID, deckId });
      setChosen(null);
      await reload();
      return deck;
    });

  return {
    detail,
    now: clock.now(),
    error: action.error ?? error,
    busy: action.busy,
    selected,
    target,
    setTarget: setChosen,
    createCards,
    toggle: (id: CapturedPhraseId) =>
      setSkipped((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id])),
    addPhrase: (text: string, timestamp: string) =>
      change(() => capturePhrase.execute({ entryId, text, timestamp: timestamp.trim() || null })),
    editPhrase: (phrase: CapturedPhrase, patch: PhraseChange) =>
      change(() => capturePhrase.execute({ id: phrase.id, entryId, text: phrase.text, ...patch })),
    removePhrase: (phrase: CapturedPhrase) => change(() => deletePhrase.execute(phrase.id)),
    setComprehension: (comprehension: Comprehension) =>
      change(async () => {
        if (detail) await logImmersion.execute({ ...detail.entry, comprehension });
      }),
  };
}

export type EntryState = ReturnType<typeof useEntry>;
