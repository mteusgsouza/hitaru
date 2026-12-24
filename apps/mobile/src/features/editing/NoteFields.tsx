import { Text, TextField } from '@hitaru/ui';
import type { NoteDraft } from './useNoteForm';

interface NoteFieldsProps {
  draft: NoteDraft;
  patch: (p: Partial<NoteDraft>) => void;
  /** Saiu do campo em japonês: hora de consultar o dicionário. */
  onExpressionDone: () => void;
}

export function NoteFields({ draft, patch, onExpressionDone }: NoteFieldsProps) {
  return (
    <>
      <TextField label="Japonês" placeholder="palavra, kanji ou frase" value={draft.expression} autoCorrect={false}
        onChangeText={(expression) => patch({ expression })} onBlur={onExpressionDone} />
      <TextField label="Leitura" placeholder="em kana" value={draft.reading} autoCorrect={false}
        onChangeText={(reading) => patch({ reading })} />
      <TextField label="Significado" value={draft.meaning} onChangeText={(meaning) => patch({ meaning })} />
      <TextField label="Frase em peças (opcional)" placeholder="水|を|飲みます" value={draft.segments} autoCorrect={false}
        onChangeText={(segments) => patch({ segments })} />
      <Text variant="caption" color="textMuted">
        Separe a frase com | para poder treinar no modo Montar.
      </Text>
    </>
  );
}
