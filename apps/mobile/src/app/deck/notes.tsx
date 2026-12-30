import type { DeckId } from '@hitaru/core';
import { Button, EmptyState, ListItem, Text, TextField } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { openNoteForm } from '@/features/editing/openNoteForm';
import { useDeckNotes } from '@/features/editing/useDeckNotes';
import { openScreen } from '@/navigation/openScreen';
import { plural } from '@/shared/format';

export default function DeckNotesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const deckId = id as DeckId;
  const state = useDeckNotes(deckId);
  const { deck, notes, total, hidden, query } = state;
  const footer = <Button title="Adicionar card" variant="accent" size="lg" onPress={() => openNoteForm({ deckId })} />;
  const editDeck = () => openScreen({ pathname: '/deck/form', params: { id } });

  return (
    <Screen edges={['top', 'bottom']} footer={deck ? footer : null}>
      <BackHeader trailing={deck ? <Button title="Editar deck" variant="secondary" fullWidth={false} onPress={editDeck} /> : null} />
      {deck ? (
        <>
          <Text variant="title" accessibilityRole="header">
            {deck.title}
          </Text>
          {total === 0 ? (
            <EmptyState glyph="札" title="Nenhum card ainda" message="Adicione a primeira palavra ou frase." />
          ) : (
            <TextField label="Buscar neste deck" hideLabel icon="search" placeholder={`Buscar em ${plural(total, 'card', 'cards')}`}
              value={query} onChangeText={state.setQuery} autoCorrect={false} />
          )}
          {total > 0 && notes.length === 0 ? <Text color="textMuted">Nada encontrado.</Text> : null}
          {notes.map((note) => (
            <ListItem key={note.id} title={note.fields.expression}
              meta={[note.fields.reading, note.fields.meaning].filter(Boolean).join(' · ')}
              onPress={() => openNoteForm({ deckId, noteId: note.id })} />
          ))}
          {hidden > 0 ? <Button title={`Mostrar mais (${hidden})`} variant="secondary" onPress={state.showMore} /> : null}
        </>
      ) : (
        <ScreenStatus error={state.error} />
      )}
    </Screen>
  );
}
