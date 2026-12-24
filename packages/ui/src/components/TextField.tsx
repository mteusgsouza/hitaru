import { useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/ThemeProvider';
import { FieldNote, type FieldNoteProps } from './FieldNote';
import { Icon } from './Icon';
import type { IconName } from './icons';
import { Text } from './Text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'>, FieldNoteProps {
  /** Sempre lido pelo leitor de tela; `hideLabel` só o esconde visualmente. */
  label: string;
  hideLabel?: boolean;
  /** Rótulo dentro da caixa, em cima do texto. */
  labelInside?: boolean;
  icon?: IconName;
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(1.5) },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing(2.5),
    minHeight: 48,
    paddingHorizontal: t.spacing(3.5),
    borderRadius: t.radii.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  tall: { minHeight: 58, paddingLeft: t.spacing(4) },
  invalid: { borderColor: t.colors.accent },
  texts: { flex: 1 },
  input: { ...t.typography.body, flex: 1, minHeight: 46, color: t.colors.text },
  inputBelow: { minHeight: 58, paddingTop: t.spacing(5), paddingBottom: t.spacing(1) },
  labelInside: { position: 'absolute', top: t.spacing(2.5), left: 0 },
  reveal: { width: t.hitSlop, height: t.hitSlop, alignItems: 'center', justifyContent: 'center', marginRight: -t.spacing(2) },
}));

export function TextField({ label, hideLabel, labelInside, icon, error, hint, secureTextEntry, ...rest }: TextFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  const [revealed, setRevealed] = useState(false);
  return (
    <View style={styles.root}>
      {hideLabel || labelInside ? null : <Text variant="caption" weight="semibold" color="textMuted">{label}</Text>}
      <View style={[styles.box, labelInside && styles.tall, !!error && styles.invalid]}>
        {icon && <Icon name={icon} size={18} color="textMuted" />}
        <View style={styles.texts}>
          {labelInside && <Text variant="caption" color="textMuted" style={styles.labelInside}>{label}</Text>}
          <TextInput accessibilityLabel={label} placeholderTextColor={theme.colors.textMuted}
            style={[styles.input, labelInside && styles.inputBelow]} secureTextEntry={secureTextEntry && !revealed} {...rest} />
        </View>
        {secureTextEntry && <Reveal revealed={revealed} onToggle={() => setRevealed(!revealed)} />}
      </View>
      <FieldNote error={error} hint={hint} />
    </View>
  );
}

function Reveal({ revealed, onToggle }: { revealed: boolean; onToggle: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={revealed ? 'Esconder a senha' : 'Mostrar a senha'} onPress={onToggle}
      style={dimOnPress(styles.reveal)}>
      <Icon name={revealed ? 'eyeOff' : 'eye'} size={20} color="textMuted" />
    </Pressable>
  );
}
