import type { NoteFields } from '../cards/Note';
import { shuffle } from '../shared/shuffle';

/** O que liga as palavras: mesmo sentido, sentido oposto ou o uso juntas (傘 + さす). */
export const RELATIONS = ['synonym', 'antonym', 'pair'] as const;
export type Relation = (typeof RELATIONS)[number];

export interface RelatedWord {
  expression: string;
  reading: string;
  meaning: string;
}

/** Escolher, entre várias palavras, as que têm a relação pedida. */
export interface RelationExercise {
  relation: Relation;
  /** O que aparece no lugar da expressão da nota, quando ela já traz a resposta (傘を＿＿). */
  prompt: string | null;
  right: RelatedWord[];
  wrong: RelatedWord[];
  /** Diferença de uso entre as palavras, mostrada depois da resposta. */
  tip: string;
}

/**
 * Nomes dos campos em `extra`. São texto simples ("expressão|leitura|significado", palavras separadas por "/"),
 * como nas frases para montar, para passarem pelo Anki.
 */
export const RELATION_FIELDS = {
  relation: 'relation', prompt: 'relationPrompt', right: 'related', wrong: 'unrelated', tip: 'relationTip',
} as const;

const MIN_WRONG = 2;

const cell = (text: string) => text.replace(/[|/]/g, ',').trim();

export const wordsToText = (words: readonly RelatedWord[]): string =>
  words.map(({ expression, reading, meaning }) => [expression, reading, meaning].map(cell).join('|')).join('/');

const wordsFrom = (text = ''): RelatedWord[] =>
  text.split('/').flatMap((line) => {
    const [expression = '', reading = '', meaning = ''] = line.split('|').map((part) => part.trim());
    return expression ? [{ expression, reading, meaning }] : [];
  });

/** null quando a nota não tem palavras para relacionar. */
export function relationOf({ extra }: NoteFields): RelationExercise | null {
  const relation = RELATIONS.find((r) => r === extra[RELATION_FIELDS.relation]);
  const right = wordsFrom(extra[RELATION_FIELDS.right]);
  const wrong = wordsFrom(extra[RELATION_FIELDS.wrong]);
  if (!relation || right.length === 0 || wrong.length < MIN_WRONG) return null;
  return { relation, prompt: extra[RELATION_FIELDS.prompt] || null, right, wrong, tip: extra[RELATION_FIELDS.tip] ?? '' };
}

export const relationOptions = ({ right, wrong }: RelationExercise, random: () => number): RelatedWord[] =>
  shuffle([...right, ...wrong], random);

export interface RelationGrade {
  correct: boolean;
  /** Certas que ficaram de fora. */
  missed: RelatedWord[];
  /** Escolhidas que não têm a relação. */
  mistaken: RelatedWord[];
}

export function gradeRelation(picked: readonly RelatedWord[], { right }: RelationExercise): RelationGrade {
  const missed = right.filter((word) => !picked.includes(word));
  const mistaken = picked.filter((word) => !right.includes(word));
  return { correct: missed.length === 0 && mistaken.length === 0, missed, mistaken };
}
