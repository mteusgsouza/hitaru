import type { CardTemplate, DeckId } from '@hitaru/core';
import { Button } from '@hitaru/ui';
import { router } from 'expo-router';
import { LOCAL_USER_ID } from '@/di/currentUser';
import type { useDeckDetail } from './useDeckDetail';

type DeckState = ReturnType<typeof useDeckDetail>;

const study = (deckId: DeckId, mode: CardTemplate) => router.push({ pathname: '/study', params: { deckId, mode } });

/** Botões fixos do detalhe: adicionar/estudar e criar minha versão. */
export function DeckActions({ state }: { state: DeckState }) {
  const { detail, busy, selected, studyMode, add, createMyVersion } = state;
  if (!detail) return null;
  const { deck, overview } = detail;
  const noMode = !overview && selected.length === 0;

  const addAndStart = async () => {
    const mode = await add();
    if (mode) study(deck.id, mode);
  };
  const fork = async () => {
    if (await createMyVersion()) router.replace('/decks');
  };

  return (
    <>
      {overview && studyMode ? (
        <Button title="Estudar" variant="accent" size="lg" onPress={() => study(deck.id, studyMode)} />
      ) : null}
      {overview ? null : (
        <Button title="Adicionar e começar" variant="accent" size="lg" loading={busy} disabled={noMode} onPress={addAndStart} />
      )}
      {deck.ownerId === LOCAL_USER_ID ? null : (
        <Button title="Criar minha versão" variant="secondary" disabled={busy || noMode} onPress={fork} />
      )}
    </>
  );
}
