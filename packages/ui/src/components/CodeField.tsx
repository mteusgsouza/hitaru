import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { makeStyles } from '../theme/makeStyles';
import { FieldNote } from './FieldNote';
import { Text } from './Text';

export interface CodeFieldProps {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  onSubmit?: () => void;
  error?: string | null;
  autoFocus?: boolean;
}

export const CODE_LENGTH = 6;
const CELLS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(1.5) },
  row: { flexDirection: 'row', gap: t.spacing(1.75) },
  cell: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radii.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  middle: { marginLeft: t.spacing(2) },
  active: { borderWidth: 2, borderColor: t.colors.link },
  invalid: { borderColor: t.colors.accent },
  // Por cima das casas e transparente: recebe toque, colar e o preenchimento automático.
  input: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0 },
}));

/** Código recebido por e-mail: seis casas na tela, um campo só para o teclado e o leitor de tela. */
export function CodeField({ label, value, onChange, onSubmit, error, autoFocus }: CodeFieldProps) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const current = Math.min(value.length, CODE_LENGTH - 1);
  return (
    <View style={styles.root}>
      <View>
        <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden>
          {CELLS.map((index) => (
            <View key={index} style={[styles.cell, index === CODE_LENGTH / 2 && styles.middle, !!error && styles.invalid,
              focused && index === current && styles.active]}>
              <Text variant="title">{value[index] ?? ''}</Text>
            </View>
          ))}
        </View>
        {/* Sem `maxLength`: ele cortaria um código colado com espaços. */}
        <TextInput accessibilityLabel={label} value={value} keyboardType="number-pad" autoComplete="one-time-code"
          textContentType="oneTimeCode" caretHidden autoFocus={autoFocus} style={styles.input}
          onChangeText={(text) => onChange(text.normalize('NFKC').replace(/\D/g, '').slice(0, CODE_LENGTH))}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onSubmitEditing={onSubmit} />
      </View>
      <FieldNote error={error} />
    </View>
  );
}
