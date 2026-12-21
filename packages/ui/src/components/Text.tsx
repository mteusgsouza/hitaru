import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors, TypographyVariant } from '../theme/types';

export interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  /** Token de cor do tema (nunca um hex solto). */
  color?: keyof ThemeColors;
}

export function Text({ variant = 'body', color = 'text', style, ...rest }: TextProps) {
  const theme = useTheme();
  return <RNText style={[theme.typography[variant], { color: theme.colors[color] }, style]} {...rest} />;
}
