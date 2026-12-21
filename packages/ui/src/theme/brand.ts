import { palette as p } from './palette';

/** Cores da marca: fixas, não mudam com o tema (cada variante do logo já é um esquema). */
export const brandColors = {
  main: { background: p.washi100, sun: p.shu600, water: p.ai600, waves: p.ai200, border: p.washiLine },
  night: { background: p.sumi900, sun: p.shu400, water: p.ai800, waves: p.ai200, border: p.sumi900 },
  mono: { background: p.white, sun: p.sumi900, water: p.white, waves: p.sumi900, border: p.washiLine },
  seal: { background: p.shu600, sun: p.washi100, water: p.shu600, waves: p.washi100, border: p.shu600 },
  kana: { background: p.ai600, sun: p.shu600, water: p.washi100, waves: p.ai200, border: p.ai600 },
} as const;

export type LogoVariant = keyof typeof brandColors;
