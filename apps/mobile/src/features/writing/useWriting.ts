import type { StudyItem } from '@hitaru/core';
import { gradeWriting, strokesOf, type Point, type WritingGrade } from '@hitaru/handwriting';
import { useMemo, useState } from 'react';

interface WritingState {
  index: number;
  strokes: Point[][];
  grade: WritingGrade | null;
  /** Verificações com erro, somando todos os caracteres. */
  mistakes: number;
  guide: boolean;
  /** O guia ficou visível em algum momento do card. */
  guided: boolean;
}

/** Sem os traços errados da última verificação. */
const validStrokes = ({ strokes, grade }: WritingState) => (grade?.mistake ? strokes.slice(0, grade.mistake.index) : strokes);

/** Escrita de uma palavra, um caractere por vez. Card novo começa com o guia ligado. */
export function useWriting({ note, card }: StudyItem) {
  const characters = useMemo(() => strokesOf(note.fields.expression), [note]);
  const isNew = card.srs.phase === 'new';
  const [state, setState] = useState<WritingState>({
    index: 0,
    strokes: [],
    grade: null,
    mistakes: 0,
    guide: isNew,
    guided: isNew,
  });
  const current = characters[state.index]!;
  const drawnOk = validStrokes(state).length;

  return {
    ...state,
    characters,
    current,
    isLast: state.index === characters.length - 1,
    /** Número do traço que falta fazer (ou refazer). */
    nextStroke: Math.min(drawnOk + 1, current.paths.length),
    /** Onde começa o próximo traço; só aparece com guia ou depois de verificar. */
    start: state.guide || state.grade ? (current.points[drawnOk]?.[0] ?? null) : null,
    draw: (stroke: Point[]) => setState((s) => ({ ...s, strokes: [...validStrokes(s), stroke], grade: null })),
    undo: () =>
      setState((s) => ({ ...s, strokes: s.grade?.mistake ? validStrokes(s) : s.strokes.slice(0, -1), grade: null })),
    clear: () => setState((s) => ({ ...s, strokes: [], grade: null })),
    toggleGuide: () => setState((s) => ({ ...s, guide: !s.guide, guided: true })),
    verify: () =>
      setState((s) => {
        const grade = gradeWriting(s.strokes, current.points);
        return { ...s, grade, mistakes: s.mistakes + (grade.mistake ? 1 : 0) };
      }),
    next: () => setState((s) => ({ ...s, index: s.index + 1, strokes: [], grade: null })),
  };
}
