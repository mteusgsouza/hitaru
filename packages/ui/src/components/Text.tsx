import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { fontFamilies, type FontWeightName } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors, TypographyVariant } from '../theme/types';

export interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  /** Token de cor do tema (nunca um hex solto). */
  color?: keyof ThemeColors;
  /** Troca o peso da variante (nunca use fontWeight direto). */
  weight?: FontWeightName;
}

export function Text({ variant = 'body', color = 'text', weight, style, ...rest }: TextProps) {
  const theme = useTheme();
  const family = weight && { fontFamily: fontFamilies[weight] };
  return <RNText style={[theme.typography[variant], { color: theme.colors[color] }, family, style]} {...rest} />;
}
