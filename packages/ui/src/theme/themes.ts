import { createTheme } from './createTheme';
import { palette as p } from './palette';
import type { Theme } from './types';

export const lightTheme: Theme = createTheme({
  name: 'washi',
  dark: false,
  colors: {
    background: p.washi100,
    surface: p.white,
    surfaceMuted: p.washi200,
    border: p.washi300,
    borderStrong: p.washi400,
    text: p.sumi900,
    textMuted: p.sumi400,
    inverse: p.sumi900,
    onInverse: p.washi100,
    primary: p.sumi900,
    onPrimary: p.washi100,
    primarySoft: p.ai100,
    onPrimarySoft: p.ai600,
    accent: p.shu600,
    onAccent: p.white,
    accentSoft: p.shu100,
    onAccentSoft: p.shu800,
    success: p.matcha700,
    successSoft: p.matcha100,
    link: p.ai600,
    onLink: p.white,
    inverseMuted: p.stone300,
    inverseAccent: p.shu400,
    inverseTrack: p.sumi700,
    chartBar: p.ai250,
  },
});

export const darkTheme: Theme = createTheme({
  name: 'sumi',
  dark: true,
  colors: {
    background: p.sumi900,
    surface: p.sumi800,
    surfaceMuted: p.sumi700,
    border: p.sumi700,
    borderStrong: p.sumi500,
    text: p.washi100,
    textMuted: p.washi400,
    inverse: p.washi100,
    onInverse: p.sumi900,
    primary: p.washi100,
    onPrimary: p.sumi900,
    primarySoft: p.sumi700,
    onPrimarySoft: p.ai300,
    accent: p.shu300,
    onAccent: p.sumi900,
    accentSoft: p.sumi700,
    onAccentSoft: p.shu200,
    success: p.matcha400,
    successSoft: p.sumi700,
    link: p.ai300,
    onLink: p.sumi900,
    inverseMuted: p.sumi500,
    inverseAccent: p.shu600,
    inverseTrack: p.washi300,
    chartBar: p.ai600,
  },
});

/** Registro de temas disponíveis: para adicionar um tema, basta incluí-lo aqui. */
export const themes = { light: lightTheme, dark: darkTheme } as const;
export type ThemeName = keyof typeof themes;
