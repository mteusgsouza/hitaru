import { goalKey, type Goal, type Interest, type JlptLevel } from '@hitaru/core';

export interface GoalRow {
  id: string;
  position: number;
  kind: string;
  jlpt_level: string | null;
  target_date: number | null;
  target_count: number | null;
  interest: string | null;
}

export function goalToRow(goal: Goal, position: number): GoalRow {
  return {
    id: goalKey(goal),
    position,
    kind: goal.kind,
    jlpt_level: goal.kind === 'jlpt' ? goal.level : null,
    target_date: goal.kind === 'jlpt' ? (goal.targetDate?.getTime() ?? null) : null,
    target_count: goal.kind === 'writtenKanji' ? goal.target : null,
    interest: goal.kind === 'interest' ? goal.interest : null,
  };
}

export function goalFromRow(row: GoalRow): Goal {
  if (row.kind === 'jlpt') {
    const targetDate = row.target_date === null ? null : new Date(row.target_date);
    return { kind: 'jlpt', level: row.jlpt_level as JlptLevel, targetDate };
  }
  if (row.kind === 'writtenKanji') return { kind: 'writtenKanji', target: row.target_count ?? 0 };
  return { kind: 'interest', interest: row.interest as Interest };
}
