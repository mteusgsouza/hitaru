import { buildTiles, gradeSentence, type SentenceExercise, type SentenceGrade, type Tile } from '@hitaru/core';
import { useState } from 'react';

interface BuildingState {
  picked: Tile[];
  grade: SentenceGrade | null;
  mistakes: number;
}

/** Monta a frase peça por peça; as peças são sorteadas uma vez por card. */
export function useBuilding(exercise: SentenceExercise, random: () => number = Math.random) {
  const [tiles] = useState(() => buildTiles(exercise, random));
  const [{ picked, grade, mistakes }, setState] = useState<BuildingState>({ picked: [], grade: null, mistakes: 0 });

  return {
    tiles,
    picked,
    grade,
    mistakes,
    isUsed: (tile: Tile) => picked.includes(tile),
    /** Põe a peça no fim da frase ou a devolve. Travado enquanto a correção está na tela. */
    toggle: (tile: Tile) =>
      setState((s) => {
        if (s.grade) return s;
        const without = s.picked.filter((t) => t !== tile);
        return { ...s, picked: without.length < s.picked.length ? without : [...s.picked, tile] };
      }),
    verify: () =>
      setState((s) => {
        const result = gradeSentence(s.picked.map((t) => t.text), exercise.accepted);
        return { ...s, grade: result, mistakes: s.mistakes + (result.correct ? 0 : 1) };
      }),
    retry: () => setState((s) => ({ ...s, grade: null })),
  };
}
