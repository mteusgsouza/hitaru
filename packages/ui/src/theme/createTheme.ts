import type { TextStyle } from 'react-native';
import type { Theme, ThemeColors, TypographyVariant } from './types';

const SPACING_UNIT = 4;

/**
 * Sem fontFamily: usa a fonte do sistema até as fontes do design (Inter / Noto Serif JP)
 * serem carregadas pelo app. Aí basta passar `overrides.typography`.
 */
const typography: Record<TypographyVariant, TextStyle> = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.6 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  kanji: { fontSize: 64, lineHeight: 84, fontWeight: '700' },
};

export interface ThemeInput {
  name: string;
  dark: boolean;
  colors: ThemeColors;
  /** Sobrescritas pontuais (ex.: fontes carregadas, tipografia maior para acessibilidade). */
  overrides?: {
    radii?: Partial<Theme['radii']>;
    typography?: Partial<Record<TypographyVariant, TextStyle>>;
  };
}

/** Une as cores de um tema às escalas compartilhadas (espaço, raios, tipo). */
export function createTheme({ name, dark, colors, overrides }: ThemeInput): Theme {
  return {
    name,
    dark,
    colors,
    spacing: (steps) => steps * SPACING_UNIT,
    radii: { sm: 10, md: 14, lg: 18, xl: 24, pill: 999, ...overrides?.radii },
    typography: { ...typography, ...overrides?.typography },
    hitSlop: 44,
  };
}
