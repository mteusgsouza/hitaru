import { Button, Chip, FieldNote, Surface, Text, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { openDeck } from '@/components/DeckRow';
import { plural } from '@/shared/format';
import { NEW_DECK, type EntryState } from './useEntry';

function ctaTitle(count: number, isNew: boolean): string {
  if (count === 0) return 'Selecione frases';
  const cards = plural(count, 'card', 'cards');
  return isNew ? `Criar deck com ${cards}` : `Adicionar ${cards}`;
}

/** Rodapé do registro: para onde vão os cards e o botão que os cria. */
export function DeckTarget({ state }: { state: EntryState }) {
  const styles = useStyles();
  const [choosing, setChoosing] = useState(false);
  const { detail, selected, target, setTarget, createCards, busy } = state;
  if (!detail) return null;

  const options = [
    { id: NEW_DECK, label: `Novo deck: ${detail.entry.title}` } as const,
    ...detail.targets.map((deck) => ({ id: deck.id, label: deck.title })),
  ];
  const create = async () => {
    const deck = await createCards();
    if (deck) openDeck(deck.id);
  };

  return (
    <>
      <Surface padding={10} style={styles.target}>
        <View style={styles.name}>
          <Text variant="caption" color="textMuted">
            Salvar no deck
          </Text>
          <Text weight="semibold" numberOfLines={1}>
            {options.find((o) => o.id === target)?.label}
          </Text>
        </View>
        {options.length > 1 ? (
          <Button title="Trocar" variant="ghost" fullWidth={false} onPress={() => setChoosing(!choosing)} />
        ) : null}
      </Surface>
      {choosing ? (
        <View style={styles.options}>
          {options.map((o) => (
            <Chip key={o.id} label={o.label} selected={o.id === target}
              onPress={() => { setTarget(o.id); setChoosing(false); }} />
          ))}
        </View>
      ) : null}
      <FieldNote error={state.error} />
      <Button title={ctaTitle(selected.length, target === NEW_DECK)} variant="accent" size="lg" loading={busy}
        disabled={selected.length === 0} onPress={create} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  target: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(2.5) },
  name: { flex: 1 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
