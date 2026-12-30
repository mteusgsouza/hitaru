import type { CardTemplate, Deck, DeckId } from '@hitaru/core';
import { Button, FieldNote, Text, makeStyles } from '@hitaru/ui';
import { router } from 'expo-router';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { openNoteForm } from '@/features/editing/openNoteForm';
import { openScreen } from '@/navigation/openScreen';
import type { useDeckDetail } from './useDeckDetail';

type DeckState = ReturnType<typeof useDeckDetail>;

const study = (deckId: DeckId, mode: CardTemplate) => openScreen({ pathname: '/study', params: { deckId, mode } });

/** Botões fixos do detalhe: adicionar/estudar e criar minha versão. */
export function DeckActions({ state }: { state: DeckState }) {
  const styles = useStyles();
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
      <FieldNote error={state.error} />
      {overview ? (
        <StartButton deck={deck} mode={studyMode} />
      ) : (
        <Button title="Adicionar e começar" variant="accent" size="lg" loading={busy} disabled={noMode} onPress={addAndStart} />
      )}
      {deck.ownerId === LOCAL_USER_ID ? null : (
        <>
          <Button title="Criar minha versão" variant="secondary" disabled={busy || noMode} onPress={fork} />
          <Text variant="caption" color="textMuted" style={styles.note}>
            {overview ? 'Cópia editável com seu progresso. O original continua.' : 'Cópia editável, sem mudar o original.'}
          </Text>
        </>
      )}
    </>
  );
}

/** Um deck ainda vazio pede o primeiro card em vez de estudo. */
function StartButton({ deck, mode }: { deck: Deck; mode: CardTemplate | null }) {
  if (mode) return <Button title="Estudar" variant="accent" size="lg" onPress={() => study(deck.id, mode)} />;
  if (deck.ownerId !== LOCAL_USER_ID) return null;
  return <Button title="Adicionar card" variant="accent" size="lg" onPress={() => openNoteForm({ deckId: deck.id })} />;
}

const useStyles = makeStyles(() => ({ note: { textAlign: 'center' } }));
