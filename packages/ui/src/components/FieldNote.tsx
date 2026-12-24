import { Text } from './Text';

export interface FieldNoteProps {
  /** O que há de errado com o valor; toma o lugar da dica. */
  error?: string | null;
  hint?: string;
}

/** A linha embaixo de um campo. O leitor de tela lê o erro assim que aparece. */
export function FieldNote({ error, hint }: FieldNoteProps) {
  if (error) {
    return (
      <Text variant="caption" color="accent" accessibilityRole="alert">
        {error}
      </Text>
    );
  }
  return hint ? (
    <Text variant="caption" color="textMuted">
      {hint}
    </Text>
  ) : null;
}
