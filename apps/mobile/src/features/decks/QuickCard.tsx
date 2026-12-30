import type { Deck } from '@hitaru/core';
import { Button, Surface, Text, TextField, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { openNoteForm } from '@/features/editing/openNoteForm';
import { LIMITS } from '@/shared/limits';

/** Digitar a palavra aqui já abre o card preenchido, no deck mexido por último. */
export function QuickCard({ deck }: { deck: Deck }) {
  const styles = useStyles();
  const [text, setText] = useState('');
  const open = () => {
    // O "Enter" do teclado chega aqui mesmo com o botão desligado.
    if (!text.trim()) return;
    openNoteForm({ deckId: deck.id, expression: text.trim() });
    setText('');
  };
  return (
    <Surface padding={14} style={styles.box}>
      <Text variant="heading">Card rápido</Text>
      <Text variant="caption" color="textMuted">
        em {deck.title}
      </Text>
      <TextField label="Palavra ou kanji" hideLabel placeholder="Palavra ou kanji" value={text} autoCorrect={false}
        maxLength={LIMITS.expression} onChangeText={setText} onSubmitEditing={open} />
      <Button title="Continuar" variant="secondary" disabled={!text.trim()} onPress={open} />
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({ box: { gap: t.spacing(2) } }));
