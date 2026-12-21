import type { ThemeColors } from './types';

export type Tone = 'neutral' | 'accent' | 'primary' | 'success';

/** Par fundo/texto suave de cada tom, usado por selos e ladrilhos. */
export const TONES: Record<Tone, { background: keyof ThemeColors; foreground: keyof ThemeColors }> = {
  neutral: { background: 'surfaceMuted', foreground: 'text' },
  accent: { background: 'accentSoft', foreground: 'onAccentSoft' },
  primary: { background: 'primarySoft', foreground: 'onPrimarySoft' },
  success: { background: 'successSoft', foreground: 'success' },
};
