import type { Goal } from '@hitaru/core';
import { draftOf, examDateProblem, goalsOf, maskCount, parseExamDate } from './goalsDraft';

describe('goalsDraft', () => {
  it('vai e volta sem perder objetivos', () => {
    const goals: Goal[] = [
      { kind: 'jlpt', level: 'N4', targetDate: new Date(2027, 6, 4) },
      { kind: 'writtenKanji', target: 300 },
      { kind: 'interest', interest: 'travel' },
    ];
    expect(draftOf(goals).examDate).toBe('04/07/2027');
    expect(goalsOf(draftOf(goals))).toEqual(goals);
  });

  it('data vazia é opcional e data torta é inválida', () => {
    expect(parseExamDate(' ')).toBeNull();
    expect(parseExamDate('07/2027')?.getTime()).toBeNaN();
    expect(goalsOf({ jlpt: null, examDate: '', kanjiTarget: '', interests: [] })).toEqual([]);
  });

  it('diz o que há de errado com a data da prova', () => {
    const now = new Date(2026, 11, 24, 15);
    expect(examDateProblem('', now)).toBeNull();
    expect(examDateProblem('24/12/2026', now)).toBeNull();
    expect(examDateProblem('23/12/2026', now)).toBe('Essa data já passou.');
    expect(examDateProblem('31/02/2027', now)).toBe('Essa data não existe.');
    expect(examDateProblem('04/07', now)).toMatch(/dia, mês e ano/);
  });

  it('a quantidade de kanji só aceita números', () => {
    expect([maskCount('300'), maskCount('水 e 火'), maskCount('30a0'), maskCount('３００')]).toEqual(['300', '', '300', '300']);
  });
});
