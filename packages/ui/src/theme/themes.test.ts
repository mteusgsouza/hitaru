import { contrastRatio } from './contrast';
import { themes } from './themes';
import type { ThemeColors } from './types';

/** Pares texto/fundo que todo tema precisa garantir (WCAG AA: 4.5:1). */
const PAIRS: [keyof ThemeColors, keyof ThemeColors][] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['textMuted', 'background'],
  ['textMuted', 'surface'],
  ['onPrimary', 'primary'],
  ['onAccent', 'accent'],
  ['onAccentSoft', 'accentSoft'],
  ['onPrimarySoft', 'primarySoft'],
  ['onInverse', 'inverse'],
  ['success', 'successSoft'],
  ['onLink', 'link'],
  ['link', 'background'],
  ['link', 'surface'],
  ['accent', 'surface'],
  ['text', 'surfaceMuted'],
  ['text', 'primarySoft'],
  ['text', 'chartBar'],
  ['inverseMuted', 'inverse'],
  ['inverseAccent', 'inverse'],
  ['text', 'sky'],
  ['onSea', 'sea'],
  ['onSea', 'seaDeep'],
  ['onSeaMuted', 'sea'],
  ['onSeaMuted', 'seaDeep'],
  ['accent', 'background'],
];

describe.each(Object.entries(themes))('tema %s', (_, theme) => {
  it.each(PAIRS)('%s sobre %s tem contraste >= 4.5', (fg, bg) => {
    expect(contrastRatio(theme.colors[fg], theme.colors[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it('usa escala de espaçamento de 4px', () => {
    expect(theme.spacing(4)).toBe(16);
  });
});

describe('contrastRatio', () => {
  it('preto sobre branco = 21', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
  });
});
