import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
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
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        {
          height: BUTTON_HEIGHTS[size],
          borderRadius: size === 'compact' ? theme.radii.pill : theme.radii.md,
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors[colors.foreground]} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text variant="label" color={colors.foreground} weight={size === 'lg' ? 'bold' : undefined}
            style={size === 'lg' ? styles.large : undefined}>
            {title}
          </Text>
          {trailingIcon ? <Icon name={trailingIcon} size={18} color={colors.foreground} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, alignItems: 'center', justifyContent: 'center', minWidth: 88, paddingHorizontal: 20 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  large: { fontSize: 16 },
});
