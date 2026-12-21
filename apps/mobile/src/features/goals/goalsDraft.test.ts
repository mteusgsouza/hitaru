import type { Goal } from '@hitaru/core';
import { draftOf, goalsOf, parseMonth } from './goalsDraft';

describe('goalsDraft', () => {
  it('vai e volta sem perder objetivos', () => {
    const goals: Goal[] = [
      { kind: 'jlpt', level: 'N4', targetDate: new Date(2027, 6, 1) },
      { kind: 'writtenKanji', target: 300 },
      { kind: 'interest', interest: 'travel' },
    ];
    expect(draftOf(goals).examDate).toBe('07/2027');
    expect(goalsOf(draftOf(goals))).toEqual(goals);
  });

  it('data vazia é opcional e data torta é inválida', () => {
    expect(parseMonth(' ')).toBeNull();
    expect(parseMonth('13/2027')?.getTime()).toBeNaN();
    expect(goalsOf({ jlpt: null, examDate: '', kanjiTarget: '', interests: [] })).toEqual([]);
  });
});
