import type { Theme, ThemeColors } from '../theme/types';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'sea' | 'seaOutline';
/** compact = pílula com a largura do texto. */
export type ButtonSize = 'compact' | 'md' | 'lg';

interface VariantTokens {
  background: keyof ThemeColors | 'transparent';
  foreground: keyof ThemeColors;
  border: keyof ThemeColors | 'transparent';
}

/** Mapa variante → tokens. Para uma nova variante, adicione uma linha aqui. */
export const BUTTON_VARIANTS: Record<ButtonVariant, VariantTokens> = {
  primary: { background: 'primary', foreground: 'onPrimary', border: 'transparent' },
  accent: { background: 'accent', foreground: 'onAccent', border: 'transparent' },
  secondary: { background: 'surface', foreground: 'text', border: 'borderStrong' },
  ghost: { background: 'transparent', foreground: 'text', border: 'transparent' },
  // Sobre a cena do mar (`SeaScene`).
  sea: { background: 'onSea', foreground: 'seaDeep', border: 'transparent' },
  seaOutline: { background: 'transparent', foreground: 'onSea', border: 'onSeaMuted' },
};

/** 44 é o mínimo confortável para o dedo: nenhum botão desce disso. */
export const BUTTON_HEIGHTS: Record<ButtonSize, number> = { compact: 44, md: 44, lg: 48 };

const resolve = (theme: Theme, token: keyof ThemeColors | 'transparent') =>
  token === 'transparent' ? 'transparent' : theme.colors[token];

export function buttonColors(theme: Theme, variant: ButtonVariant) {
  const tokens = BUTTON_VARIANTS[variant];
  return {
    backgroundColor: resolve(theme, tokens.background),
    borderColor: resolve(theme, tokens.border),
    foreground: tokens.foreground,
  };
}
