import type { NoteFields } from '../cards/Note';

/** Lacuna numa frase, como o JLPT pergunta gramática. */
export interface GrammarGap {
  /** A frase com `BLANK` no lugar da resposta. */
  prompt: string;
  right: string;
  wrong: string[];
}

export const BLANK = '＿＿';

/** Nomes dos campos em `extra`; as alternativas são separadas por "/", a certa primeiro. */
export const GAP_FIELDS = { prompt: 'gapPrompt', options: 'gapOptions' } as const;

/** null quando a nota não tem uma lacuna completa. */
export function gapOf({ extra }: NoteFields): GrammarGap | null {
  const prompt = extra[GAP_FIELDS.prompt] ?? '';
  const [right, ...wrong] = (extra[GAP_FIELDS.options] ?? '').split('/').map((s) => s.trim()).filter(Boolean);
  return right && wrong.length > 0 && prompt.includes(BLANK) ? { prompt, right, wrong } : null;
}
