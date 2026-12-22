import type { NoteFields } from '../cards/Note';

/** Frase para montar com peças. */
export interface SentenceExercise {
  segments: string[];
  /** Todas as ordens certas, a principal primeiro. */
  accepted: string[][];
  /** Peças que sobram. */
  distractors: string[];
}

/**
 * Nomes dos campos em `extra`. São texto simples (peças com "|", alternativas com "/")
 * para passarem pelo Anki como campos comuns.
 */
export const SENTENCE_FIELDS = { segments: 'segments', accepted: 'acceptedAnswers', distractors: 'distractors' } as const;

const pieces = (text = '') => text.split('|').map((s) => s.trim()).filter(Boolean);

/** null quando a nota não tem uma frase separada em peças. */
export function sentenceOf(fields: NoteFields): SentenceExercise | null {
  const segments = pieces(fields.extra[SENTENCE_FIELDS.segments]);
  if (segments.length < 2) return null;
  const others = (fields.extra[SENTENCE_FIELDS.accepted] ?? '').split('/').map(pieces).filter((a) => a.length > 0);
  return { segments, accepted: [segments, ...others], distractors: pieces(fields.extra[SENTENCE_FIELDS.distractors]) };
}

export interface Tile {
  /** Peças iguais (dois は) continuam distintas. */
  id: number;
  text: string;
}

/** Embaralha uma cópia (Fisher–Yates). */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

const joined = (words: readonly string[]) => words.join('');

/** As peças da frase mais as que sobram, fora da ordem da resposta. */
export function buildTiles(exercise: SentenceExercise, random: () => number): Tile[] {
  const words = [...exercise.segments, ...exercise.distractors];
  let order = shuffle(words, random);
  // Sorteio que já começa com a resposta pronta: gira uma peça.
  if (exercise.accepted.some((a) => joined(order).startsWith(joined(a)))) order = [...order.slice(1), order[0]!];
  return order.map((text, id) => ({ id, text }));
}

export type SentenceHint =
  | { kind: 'replace'; position: number; expected: string; got: string }
  | { kind: 'missing'; expected: string }
  | { kind: 'extra'; got: string };

export type SentenceGrade = { correct: true; alternatives: string[] } | { correct: false; hint: SentenceHint };

/** Quantas peças batem na posição certa. */
const score = (words: readonly string[], answer: readonly string[]) => answer.filter((w, i) => words[i] === w).length;

function hintFor(words: readonly string[], accepted: readonly string[][]): SentenceHint {
  const best = accepted.reduce((a, b) => (score(words, b) > score(words, a) ? b : a));
  const position = best.findIndex((word, i) => words[i] !== word);
  if (position < 0) return { kind: 'extra', got: words[best.length]! };
  const expected = best[position]!;
  const got = words[position];
  return got === undefined ? { kind: 'missing', expected } : { kind: 'replace', position, expected, got };
}

/** Compara com a resposta aceita mais próxima e aponta a primeira peça errada. */
export function gradeSentence(words: readonly string[], accepted: readonly string[][]): SentenceGrade {
  const built = joined(words);
  if (!accepted.some((a) => joined(a) === built)) return { correct: false, hint: hintFor(words, accepted) };
  return { correct: true, alternatives: accepted.map(joined).filter((a) => a !== built) };
}
