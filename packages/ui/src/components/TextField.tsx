import { useState, type ReactNode } from 'react';
import { Platform, Pressable, TextInput, View, type TextInputProps, type TextStyle } from 'react-native';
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
  /** Botão no fim da caixa. */
  action?: FieldAction;
}

export interface FieldAction {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** O que o botão abre está aberto? Só para botões que abrem algo. */
  expanded?: boolean;
}

/** O contorno do navegador marcaria só o miolo: quem mostra o foco é a caixa inteira. */
const NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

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
  // O contorno fica por fora da borda: o campo não muda de tamanho.
  focused: { borderColor: t.colors.link, outlineWidth: 1, outlineStyle: 'solid', outlineColor: t.colors.link },
  tall: { minHeight: 58, paddingLeft: t.spacing(4) },
  invalid: { borderColor: t.colors.accent },
  texts: { flex: 1 },
  input: { ...t.typography.body, flex: 1, minHeight: 46, color: t.colors.text },
  inputBelow: { minHeight: 58, paddingTop: t.spacing(5), paddingBottom: t.spacing(1) },
  labelInside: { position: 'absolute', top: t.spacing(2.5), left: 0 },
  action: { width: t.hitSlop, height: t.hitSlop, alignItems: 'center', justifyContent: 'center', marginRight: -t.spacing(2) },
}));

export function TextField({ label, hideLabel, labelInside, icon, error, hint, secureTextEntry, action, onFocus, onBlur, ...rest }: TextFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  const secret = useSecret(!!secureTextEntry);
  const { focused, ...focusEvents } = useFocus(onFocus, onBlur);
  const button = secret.action ?? action;
  return (
    <View style={styles.root}>
      {hideLabel || labelInside ? null : <Text variant="caption" weight="semibold" color="textMuted">{label}</Text>}
      <Box tall={labelInside} focused={focused} invalid={!!error}>
        {icon && <Icon name={icon} size={18} color="textMuted" />}
        <View style={styles.texts}>
          {labelInside && <Text variant="caption" color="textMuted" style={styles.labelInside}>{label}</Text>}
          <TextInput accessibilityLabel={label} placeholderTextColor={theme.colors.textMuted}
            style={[styles.input, labelInside && styles.inputBelow, NO_OUTLINE]} secureTextEntry={secret.hidden} {...rest} {...focusEvents} />
        </View>
        {button && <ActionButton {...button} />}
      </Box>
      <FieldNote error={error} hint={hint} />
    </View>
  );
}

function Box({ tall, focused, invalid, children }: { tall?: boolean; focused: boolean; invalid: boolean; children: ReactNode }) {
  const styles = useStyles();
  return <View style={[styles.box, tall && styles.tall, focused && styles.focused, invalid && styles.invalid]}>{children}</View>;
}

function useFocus(onFocus: TextInputProps['onFocus'], onBlur: TextInputProps['onBlur']) {
  const [focused, setFocused] = useState(false);
  const events: Pick<TextInputProps, 'onFocus' | 'onBlur'> = {
    onFocus: (event) => {
      setFocused(true);
      onFocus?.(event);
    },
    onBlur: (event) => {
      setFocused(false);
      onBlur?.(event);
    },
  };
  return { focused, ...events };
}

/** A senha começa escondida, com um botão para vê-la. */
function useSecret(secret: boolean): { hidden: boolean; action?: FieldAction } {
  const [hidden, setHidden] = useState(true);
  if (!secret) return { hidden: false };
  const onPress = () => setHidden(!hidden);
  return { hidden, action: hidden ? { icon: 'eye', label: 'Mostrar a senha', onPress } : { icon: 'eyeOff', label: 'Esconder a senha', onPress } };
}

function ActionButton({ icon, label, onPress, expanded }: FieldAction) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded }} onPress={onPress}
      style={dimOnPress(styles.action)}>
      <Icon name={icon} size={20} color="textMuted" />
    </Pressable>
  );
}
