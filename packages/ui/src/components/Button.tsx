import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View, type PressableProps } from 'react-native';
import { PressableScale } from '../motion/PressableScale';
import { useTheme } from '../theme/ThemeProvider';
import type { Theme, ThemeColors } from '../theme/types';
import { Icon } from './Icon';
import type { IconName } from './icons';
import { BUTTON_HEIGHTS, buttonColors, type ButtonSize, type ButtonVariant } from './buttonVariants';
import { Text } from './Text';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  /** Depois do texto, na cor dele. */
  trailingIcon?: IconName;
  /** Sem valor, só o `compact` tem a largura do texto. */
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  icon,
  trailingIcon,
  fullWidth = size !== 'compact',
  ...rest
}: ButtonProps) {
  const theme = useTheme();
  const colors = buttonColors(theme, variant);
  const inactive = !!(disabled || loading);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      style={{ alignSelf: fullWidth ? 'stretch' : 'flex-start' }}
      faceStyle={[styles.base, faceOf(theme, variant, size), inactive && styles.inactive]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors[colors.foreground]} />
      ) : (
        <Label title={title} color={colors.foreground} large={size === 'lg'} icon={icon} trailingIcon={trailingIcon} />
      )}
    </PressableScale>
  );
}

interface LabelProps extends Pick<ButtonProps, 'title' | 'icon' | 'trailingIcon'> {
  color: keyof ThemeColors;
  large: boolean;
}

function Label({ title, color, large, icon, trailingIcon }: LabelProps) {
  const { typography } = useTheme();
  return (
    <View style={styles.content}>
      {icon}
      <Text variant="label" color={color} weight={large ? 'bold' : undefined} style={large && { fontSize: typography.body.fontSize }}>
        {title}
      </Text>
      {trailingIcon ? <Icon name={trailingIcon} size={18} color={color} /> : null}
    </View>
  );
}

function faceOf(theme: Theme, variant: ButtonVariant, size: ButtonSize) {
  const { backgroundColor, borderColor } = buttonColors(theme, variant);
  return { height: BUTTON_HEIGHTS[size], borderRadius: size === 'compact' ? theme.radii.pill : theme.radii.md, backgroundColor, borderColor };
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, alignItems: 'center', justifyContent: 'center', minWidth: 88, paddingHorizontal: 20 },
  inactive: { opacity: 0.5 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
