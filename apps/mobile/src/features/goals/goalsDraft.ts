import { INTERESTS, halfWidth, startOfDay, type Goal, type Interest, type JlptLevel } from '@hitaru/core';
import { DAY_LENGTH } from '@/shared/dayInput';
import { formatNumericDay, parseDay } from '@/shared/reportText';

/** O formulário de objetivos, com os campos como o usuário digita. */
export interface GoalsDraft {
  jlpt: JlptLevel | null;
  /** DD/MM/AAAA, opcional. */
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
      if (goal.targetDate) draft.examDate = formatNumericDay(goal.targetDate);
    }
  }
  return draft;
}

/** null = vazio; data inválida = `Invalid Date`, que o caso de uso recusa. */
export function parseExamDate(text: string): Date | null {
  if (!text.trim()) return null;
  return parseDay(text) ?? new Date(Number.NaN);
}

/** O que há de errado com a data da prova; null = nada, ou ela ficou em branco. */
export function examDateProblem(text: string, now: Date): string | null {
  if (!text.trim()) return null;
  const date = parseDay(text);
  if (date) return date < startOfDay(now) ? 'Essa data já passou.' : null;
  return text.length < DAY_LENGTH ? 'Escreva dia, mês e ano, como 04/07/2027.' : 'Essa data não existe.';
}

/** Mais do que isso não há kanji de uso comum. */
const KANJI_DIGITS = 4;

/** É uma quantidade: letras e kanji digitados por engano não entram. */
export const maskCount = (text: string) => halfWidth(text).replace(/\D/g, '').slice(0, KANJI_DIGITS);

export function goalsOf({ jlpt, examDate, kanjiTarget, interests }: GoalsDraft): Goal[] {
  const goals: Goal[] = [];
  if (jlpt) goals.push({ kind: 'jlpt', level: jlpt, targetDate: parseExamDate(examDate) });
  if (kanjiTarget.trim()) goals.push({ kind: 'writtenKanji', target: Number(kanjiTarget) });
  for (const interest of INTERESTS.filter((i) => interests.includes(i))) goals.push({ kind: 'interest', interest });
  return goals;
}
