import type { NoteFields } from '../cards/Note';

const KATAKANA_TO_HIRAGANA = 0x60;

/** Tira o que não se ouve: espaços, pontuação, 〜 e a diferença entre katakana e hiragana. */
export function normalizeSpeech(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\s\p{P}\p{S}]/gu, '')
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - KATAKANA_TO_HIRAGANA))
    .toLowerCase();
}

/** "にち・ひ" são duas leituras; qualquer uma vale. */
const variants = (text: string) => text.split(/[・/／、,]/).map(normalizeSpeech).filter(Boolean);

export type SpeechMatch = 'expression' | 'reading';

/** O que foi ouvido vale se bater com a expressão escrita ou com alguma leitura. */
export function matchesAnswer(heard: string, fields: Pick<NoteFields, 'expression' | 'reading'>): SpeechMatch | null {
  const said = normalizeSpeech(heard);
  if (!said) return null;
  if (said === normalizeSpeech(fields.expression)) return 'expression';
  return variants(fields.reading).includes(said) ? 'reading' : null;
}

export interface SpeechGrade {
  /** A transcrição que vale: a que acertou ou, sem acerto, a mais provável. */
  heard: string;
  match: SpeechMatch | null;
}

export function gradeSpeech(heard: string[], fields: NoteFields): SpeechGrade {
  for (const text of heard) {
    const match = matchesAnswer(text, fields);
    if (match) return { heard: text, match };
  }
  return { heard: heard[0] ?? '', match: null };
}
