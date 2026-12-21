import type { Deck } from '@hitaru/core';
import { Button, Chip, Surface, Text, TextField, makeStyles } from '@hitaru/ui';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { WEEKDAY_SHORT, WEEK_ORDER } from '@/shared/labels';
import { DURATIONS, emptyDraft, toggle, type PlanDraft } from './planDraft';

interface TrainingFormProps {
  decks: Deck[];
  /** Devolve true quando salvou. */
  onSave: (draft: PlanDraft) => Promise<boolean>;
  onClose: () => void;
}

interface FieldProps {
  draft: PlanDraft;
  patch: (p: Partial<PlanDraft>) => void;
}

export function TrainingForm({ decks, onSave, onClose }: TrainingFormProps) {
  const styles = useStyles();
  const [draft, setDraft] = useState(emptyDraft);
  const patch = (p: Partial<PlanDraft>) => setDraft((d) => ({ ...d, ...p }));
  const save = async () => {
    if (await onSave(draft)) onClose();
  };

  return (
    <Surface style={styles.form}>
      <TextField label="Nome do treino" placeholder="Kanji N5" value={draft.name} onChangeText={(name) => patch({ name })} />
      <TextField label="Horário (HH:mm)" value={draft.time} onChangeText={(time) => patch({ time })} />
      <Schedule draft={draft} patch={patch} />
      {decks.length > 0 ? <DeckChoices draft={draft} patch={patch} decks={decks} /> : null}
      <Button title="Salvar treino" variant="accent" onPress={save} />
      <Button title="Cancelar" variant="ghost" onPress={onClose} />
    </Surface>
  );
}

function Schedule({ draft, patch }: FieldProps) {
  return (
    <>
      <Group label="Dias">
        {WEEK_ORDER.map((day) => (
          <Chip key={day} label={WEEKDAY_SHORT[day] ?? ''} selected={draft.weekdays.includes(day)}
            onPress={() => patch({ weekdays: toggle(draft.weekdays, day) })} />
        ))}
      </Group>
      <Group label="Duração">
        {DURATIONS.map((minutes) => (
          <Chip key={minutes} label={`${minutes} min`} selected={draft.durationMinutes === minutes}
            onPress={() => patch({ durationMinutes: minutes })} />
        ))}
      </Group>
    </>
  );
}

function DeckChoices({ draft, patch, decks }: FieldProps & { decks: Deck[] }) {
  return (
    <Group label="Decks (opcional)">
      {decks.map((deck) => (
        <Chip key={deck.id} label={deck.title} selected={draft.deckIds.includes(deck.id)}
          onPress={() => patch({ deckIds: toggle(draft.deckIds, deck.id) })} />
      ))}
    </Group>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <Text variant="caption" weight="semibold" color="textMuted">
        {label}
      </Text>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  form: { gap: t.spacing(3) },
  group: { gap: t.spacing(1.5) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
