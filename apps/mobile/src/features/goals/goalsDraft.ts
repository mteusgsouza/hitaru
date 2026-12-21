import { INTERESTS, type Goal, type Interest, type JlptLevel } from '@hitaru/core';

/** O formulário de objetivos, com os campos como o usuário digita. */
export interface GoalsDraft {
  jlpt: JlptLevel | null;
  /** MM/AAAA, opcional. */
  examDate: string;
  kanjiTarget: string;
  interests: Interest[];
}

export function draftOf(goals: Goal[]): GoalsDraft {
  const draft: GoalsDraft = { jlpt: null, examDate: '', kanjiTarget: '', interests: [] };
  for (const goal of goals) {
    if (goal.kind === 'interest') draft.interests.push(goal.interest);
    else if (goal.kind === 'writtenKanji') draft.kanjiTarget = String(goal.target);
    else {
      draft.jlpt = goal.level;
      const date = goal.targetDate;
      if (date) draft.examDate = `${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
    }
  }
  return draft;
}

/** null = vazio; data inválida = `Invalid Date`, que o caso de uso recusa. */
export function parseMonth(text: string): Date | null {
  if (!text.trim()) return null;
  const match = /^\s*(0?[1-9]|1[0-2])\s*\/\s*(\d{4})\s*$/.exec(text);
  return match ? new Date(Number(match[2]), Number(match[1]) - 1, 1) : new Date(Number.NaN);
}

export function goalsOf({ jlpt, examDate, kanjiTarget, interests }: GoalsDraft): Goal[] {
  const goals: Goal[] = [];
  if (jlpt) goals.push({ kind: 'jlpt', level: jlpt, targetDate: parseMonth(examDate) });
  if (kanjiTarget.trim()) goals.push({ kind: 'writtenKanji', target: Number(kanjiTarget) });
  for (const interest of INTERESTS.filter((i) => interests.includes(i))) goals.push({ kind: 'interest', interest });
  return goals;
}
