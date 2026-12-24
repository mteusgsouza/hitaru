import type { TextStyle } from 'react-native';
import { fontFamilies } from './fonts';
import type { Theme, ThemeColors, TypographyVariant } from './types';

const SPACING_UNIT = 4;

const f = fontFamilies;

/** O peso vem da família (não de fontWeight): é assim que fontes carregadas funcionam no Android. */
const typography: Record<TypographyVariant, TextStyle> = {
  display: { fontFamily: f.bold, fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  title: { fontFamily: f.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.5 },
  heading: { fontFamily: f.bold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: f.regular, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: f.semibold, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: f.regular, fontSize: 12, lineHeight: 16 },
  glyph: { fontFamily: f.serifBold, fontSize: 20, lineHeight: 28 },
  kanji: { fontFamily: f.serifBold, fontSize: 64, lineHeight: 84 },
};

/** Telas até esta largura usam a escala menor: com a normal, quase todo rótulo quebra em duas linhas. */
export const NARROW_SCREEN = 360;

/** `caption` não desce de 12, para continuar legível; `kanji` é o conteúdo do estudo e não encolhe. */
const NARROW_SIZES: Partial<Record<TypographyVariant, TextStyle>> = {
  display: { fontSize: 26, lineHeight: 32 },
  title: { fontSize: 22, lineHeight: 28 },
  heading: { fontSize: 16, lineHeight: 21 },
  body: { fontSize: 14, lineHeight: 20 },
  label: { fontSize: 13, lineHeight: 17 },
  glyph: { fontSize: 18, lineHeight: 26 },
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

/** O mesmo tema com o texto menor, para telas estreitas. */
export function narrowTheme(theme: Theme): Theme {
  const sized = Object.entries(NARROW_SIZES).map(([variant, size]) => [variant, { ...theme.typography[variant as TypographyVariant], ...size }]);
  return { ...theme, typography: { ...theme.typography, ...Object.fromEntries(sized) } };
}
