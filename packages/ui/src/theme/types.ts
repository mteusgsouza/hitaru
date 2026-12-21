import type { TextStyle } from 'react-native';

/** Tokens semânticos: o "contrato" que todo tema precisa cumprir. */
export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  inverse: string;
  onInverse: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  onPrimarySoft: string;
  accent: string;
  onAccent: string;
  accentSoft: string;
  onAccentSoft: string;
  success: string;
  successSoft: string;
}

export type TypographyVariant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption' | 'kanji';

export interface Theme {
  name: string;
  dark: boolean;
  colors: ThemeColors;
  spacing: (steps: number) => number;
  radii: { sm: number; md: number; lg: number; xl: number; pill: number };
  typography: Record<TypographyVariant, TextStyle>;
  /** Área mínima de toque (acessibilidade). */
  hitSlop: number;
}
