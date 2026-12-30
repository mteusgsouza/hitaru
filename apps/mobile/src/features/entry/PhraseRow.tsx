import type { CapturedPhrase } from '@hitaru/core';
import { Button, Icon, IconButton, Surface, Text, TextField, dimOnPress, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { LIMITS, roomFor } from '@/shared/limits';
import type { PhraseChange } from './useEntry';

interface PhraseRowProps {
  phrase: CapturedPhrase;
  selected: boolean;
  onToggle: () => void;
  onEdit: (change: PhraseChange) => Promise<boolean>;
  onRemove: () => void;
}

export function PhraseRow({ phrase, selected, onToggle, onEdit, onRemove }: PhraseRowProps) {
  const styles = useStyles();
  const [editing, setEditing] = useState(false);
  const inDeck = phrase.noteId !== null;

  return (
    <Surface padding={10} style={styles.card}>
      <View style={styles.row}>
        <PhraseCheck phrase={phrase} checked={inDeck || selected} onToggle={onToggle} />
        <IconButton icon="pencil" label={`Ajustar ${phrase.text}`} onPress={() => setEditing(!editing)} />
      </View>
      {editing && !inDeck ? <PhraseEditor phrase={phrase} onEdit={onEdit} onClose={() => setEditing(false)} /> : null}
      {editing ? <Button title="Tirar do registro" variant="ghost" onPress={onRemove} /> : null}
      {editing && inDeck ? (
        <Text variant="caption" color="textMuted">
          O card já criado continua no deck; mude o texto dele por lá.
        </Text>
      ) : null}
    </Surface>
  );
}

/** A linha marcável: frase, leitura, significado e momento. */
function PhraseCheck({ phrase, checked, onToggle }: { phrase: CapturedPhrase; checked: boolean; onToggle: () => void }) {
  const styles = useStyles();
  const inDeck = phrase.noteId !== null;
  const gloss = [phrase.reading, phrase.meaning].filter(Boolean).join(' · ') || 'sem leitura nem significado';
  const note = [inDeck ? 'no deck' : null, phrase.timestamp].filter(Boolean).join(' · ');

  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={phrase.text} aria-checked={checked}
      accessibilityState={{ checked, disabled: inDeck }} disabled={inDeck} onPress={onToggle} style={dimOnPress(styles.main)}>
      <View style={[styles.box, checked && styles.checked, inDeck && styles.done]}>
        {checked ? <Icon name="check" size={16} color="onAccent" /> : null}
      </View>
      <View style={styles.body}>
        <Text variant="glyph" style={styles.japanese}>
          {phrase.text}
        </Text>
        <Text variant="caption" color="textMuted">
          {gloss}
        </Text>
        {note ? (
          <Text variant="caption" color="textMuted">
            {note}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

function PhraseEditor({ phrase, onEdit, onClose }: Pick<PhraseRowProps, 'phrase' | 'onEdit'> & { onClose: () => void }) {
  const [reading, setReading] = useState(phrase.reading);
  const [meaning, setMeaning] = useState(phrase.meaning);
  const save = async () => {
    if (await onEdit({ reading, meaning })) onClose();
  };
  return (
    <>
      <TextField label="Leitura" value={reading} maxLength={roomFor(reading, LIMITS.reading)} onChangeText={setReading} />
      <TextField label="Significado" value={meaning} maxLength={roomFor(meaning, LIMITS.meaning)} onChangeText={setMeaning} />
      <Button title="Salvar ajuste" variant="secondary" onPress={save} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(2.5) },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(2) },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), minHeight: t.hitSlop },
  body: { flex: 1, gap: t.spacing(0.5) },
  japanese: { fontSize: 18, lineHeight: 28 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: t.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: t.colors.accent, borderColor: t.colors.accent },
  done: { opacity: 0.55 },
}));
