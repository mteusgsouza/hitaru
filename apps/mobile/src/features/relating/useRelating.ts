import { gradeRelation, relationOptions, type RelatedWord, type RelationExercise, type RelationGrade } from '@hitaru/core';
import { useState } from 'react';

/** Escolhe as palavras relacionadas; as alternativas são embaralhadas uma vez por card. */
export function useRelating(exercise: RelationExercise, random: () => number = Math.random) {
  const [options] = useState(() => relationOptions(exercise, random));
  const [picked, setPicked] = useState<RelatedWord[]>([]);
  const [grade, setGrade] = useState<RelationGrade | null>(null);
  const limit = exercise.right.length;

  return {
    options,
    picked,
    grade,
    /** Com uma resposta só, escolher outra troca; com várias, a escolha para no total pedido. */
    toggle: (word: RelatedWord) =>
      setPicked((all) => {
        if (grade) return all;
        if (all.includes(word)) return all.filter((w) => w !== word);
        if (limit === 1) return [word];
        return all.length < limit ? [...all, word] : all;
      }),
    verify: () => setGrade(gradeRelation(picked, exercise)),
  };
}
