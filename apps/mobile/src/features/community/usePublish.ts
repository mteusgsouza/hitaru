import type { DeckId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

interface PublishDraft {
  title: string;
  description: string;
  authorName: string;
}

/** Publicar, atualizar e retirar um deck. Os campos começam com o que o deck já tem. */
export function usePublish(deckId: DeckId) {
  const { getPublishPreview, publishDeck, unpublishDeck } = useServices();
  const load = useCallback(() => getPublishPreview.execute(deckId, LOCAL_USER_ID), [getPublishPreview, deckId]);
  const { data: preview, error } = useAsyncData(load);
  const [edits, setEdits] = useState<Partial<PublishDraft>>({});
  const action = useAction();

  const draft: PublishDraft = {
    title: preview?.deck.title ?? '',
    description: preview?.deck.description ?? '',
    authorName: preview?.authorName ?? '',
    ...edits,
  };

  /** true = deu certo. */
  const publish = async () =>
    (await action.run(() => publishDeck.execute({ deckId, userId: LOCAL_USER_ID, ...draft }))) !== null;
  const unpublish = async () => (await action.run(() => unpublishDeck.execute(deckId, LOCAL_USER_ID))) !== null;

  return {
    preview,
    draft,
    edit: (change: Partial<PublishDraft>) => setEdits((e) => ({ ...e, ...change })),
    publish,
    unpublish,
    busy: action.busy,
    error: action.error ?? error,
  };
}

export type PublishState = ReturnType<typeof usePublish>;
