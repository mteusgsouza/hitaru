import { TextInput, View, type TextInputProps } from 'react-native';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/ThemeProvider';
import { Icon } from './Icon';
import type { IconName } from './icons';
import { Text } from './Text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  /** Sempre lido pelo leitor de tela; `hideLabel` só o esconde visualmente. */
  label: string;
  hideLabel?: boolean;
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
  input: { ...t.typography.body, flex: 1, minHeight: 46, color: t.colors.text },
}));

export function TextField({ label, hideLabel, icon, ...rest }: TextFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.root}>
      {hideLabel ? null : (
        <Text variant="caption" weight="semibold" color="textMuted">
          {label}
        </Text>
      )}
      <View style={styles.box}>
        {icon ? <Icon name={icon} size={18} color="textMuted" /> : null}
        <TextInput accessibilityLabel={label} placeholderTextColor={theme.colors.textMuted} style={styles.input} {...rest} />
      </View>
    </View>
  );
}
