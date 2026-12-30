import type { Deck, DictionaryEntry } from '@hitaru/core';
import { Button, Chip, Text, makeStyles } from '@hitaru/ui';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useServices } from '@/di/ServicesProvider';
import { ownDecks } from '@/features/decks/ownDecks';
import { openNoteForm } from '@/features/editing/openNoteForm';
import { openScreen } from '@/navigation/openScreen';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

const MAX_GLOSSES = 3;

/** Em português quando o app conhece a palavra; senão, os primeiros sentidos em inglês, para ajustar no formulário. */
const meaningOf = ({ meaning, senses }: DictionaryEntry) => meaning || (senses[0]?.definitions.slice(0, MAX_GLOSSES).join(', ') ?? '');

/** Leva a palavra para um deck do usuário, no formulário já preenchido. */
export function SaveWord({ entry }: { entry: DictionaryEntry }) {
  const { getDeckOverviews } = useServices();
  const [choosing, setChoosing] = useState(false);
  const { run, busy, error } = useAction();
  const loadDecks = useCallback(async () => ownDecks(await getDeckOverviews.execute()), [getDeckOverviews]);

  const open = ({ id }: Deck) =>
    openNoteForm({ deckId: id, expression: entry.expression, reading: entry.reading, meaning: meaningOf(entry) });
  const start = () =>
    run(async () => {
      const [first, ...others] = await loadDecks();
      if (first && others.length === 0) open(first);
      else setChoosing(true);
    });

  if (choosing) return <DeckChoice load={loadDecks} onChoose={open} />;
  return (
    <>
      <Button title="Criar card" variant="secondary" loading={busy} onPress={start} />
      {error ? <Text color="accent">{error}</Text> : null}
    </>
  );
}

/** Recarrega ao voltar para a tela: o deck pode ter acabado de ser criado. */
function DeckChoice({ load, onChoose }: { load: () => Promise<Deck[]>; onChoose: (deck: Deck) => void }) {
  const styles = useStyles();
  const { data: decks, error } = useAsyncData(load);
  if (!decks) return error ? <Text color="accent">{error}</Text> : null;
  return (
    <>
      <Text variant="caption" weight="semibold" color="textMuted">
        {decks.length > 0 ? 'Em qual deck?' : 'Os cards ficam num deck seu. Crie um e volte para guardar a palavra.'}
      </Text>
      <View style={styles.decks}>
        {decks.map((deck) => <Chip key={deck.id} label={deck.title} onPress={() => onChoose(deck)} />)}
        <Chip label="Novo deck" onPress={() => openScreen('/deck/form')} />
      </View>
    </>
  );
}

const useStyles = makeStyles((t) => ({ decks: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) } }));
