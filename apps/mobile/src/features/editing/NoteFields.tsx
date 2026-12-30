import { Text, TextField } from '@hitaru/ui';
import { LIMITS, roomFor } from '@/shared/limits';
import type { NoteDraft } from './useNoteForm';

interface NoteFieldsProps {
  draft: NoteDraft;
  patch: (p: Partial<NoteDraft>) => void;
  /** Saiu do campo em japonês: hora de consultar o dicionário. */
  onExpressionDone: () => void;
}

export function NoteFields({ draft, patch, onExpressionDone }: NoteFieldsProps) {
  const room = (field: keyof NoteDraft) => roomFor(draft[field], LIMITS[field]);
  return (
    <>
      <TextField label="Japonês" placeholder="palavra, kanji ou frase" value={draft.expression} autoCorrect={false}
        maxLength={room('expression')} onChangeText={(expression) => patch({ expression })} onBlur={onExpressionDone} />
      <TextField label="Leitura" placeholder="em kana" value={draft.reading} autoCorrect={false}
        maxLength={room('reading')} onChangeText={(reading) => patch({ reading })} />
      <TextField label="Significado" value={draft.meaning} maxLength={room('meaning')}
        onChangeText={(meaning) => patch({ meaning })} />
      <TextField label="Frase em peças (opcional)" placeholder="水|を|飲みます" value={draft.segments} autoCorrect={false}
        maxLength={room('segments')} onChangeText={(segments) => patch({ segments })} />
      <Text variant="caption" color="textMuted">
        Separe a frase com | para poder treinar no modo Montar.
      </Text>
    </>
  );
}
