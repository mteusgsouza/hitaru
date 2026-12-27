import type { RelatedWord, Relation, RelationExercise, RelationGrade } from '@hitaru/core';

const ONE: Record<Relation, string> = {
  synonym: 'Qual palavra tem o mesmo sentido?',
  antonym: 'Qual palavra é o oposto?',
  pair: 'Qual palavra completa?',
};

const MANY: Record<Relation, (count: number) => string> = {
  synonym: (count) => `Escolha as ${count} palavras de mesmo sentido`,
  antonym: (count) => `Escolha os ${count} opostos`,
  pair: (count) => `Escolha as ${count} palavras que completam`,
};

export const questionText = ({ relation, right }: RelationExercise): string =>
  right.length === 1 ? ONE[relation] : MANY[relation](right.length);

const names = (words: RelatedWord[]) => words.map((w) => w.expression).join('、');

/** Título e texto da correção; a dica de uso vem sempre no fim. */
export function gradeText({ correct, missed, mistaken }: RelationGrade, { right, tip }: RelationExercise) {
  if (correct) return { title: 'Correto!', message: tip || undefined };
  const answer = mistaken.length > 0 ? `Resposta: ${names(right)}.` : `Faltou ${names(missed)}.`;
  return { title: mistaken.length > 0 ? 'Ainda não' : 'Quase', message: [answer, tip].filter(Boolean).join(' ') };
}
