import type { Range } from '../profile/evolution';
import { startOfDay } from '../shared/clock';
import { addDays } from '../shared/week';

/** Identifica o dia local (20261220), sem depender da duração do dia. */
export const dayKey = (date: Date): number =>
  date.getFullYear() * 10_000 + (date.getMonth() + 1) * 100 + date.getDate();

/** Os dias distintos com atividade, em ordem. */
export function activeDays(dates: Date[]): Date[] {
  const days = new Map<number, Date>();
  for (const date of dates) {
    const key = dayKey(date);
    if (!days.has(key)) days.set(key, date);
  }
  return [...days.entries()].sort(([a], [b]) => a - b).map(([, date]) => startOfDay(date));
}

/** A maior quantidade de dias seguidos com atividade. */
export function longestStreak(dates: Date[]): number {
  let longest = 0;
  let current = 0;
  let expected: number | null = null;
  for (const day of activeDays(dates)) {
    current = dayKey(day) === expected ? current + 1 : 1;
    longest = Math.max(longest, current);
    expected = dayKey(addDays(day, 1));
  }
  return longest;
}

/** Cada dia do intervalo, do primeiro ao último. */
export function daysOf({ start, end }: Range): Date[] {
  const days: Date[] = [];
  for (let day = startOfDay(start); day < end; day = addDays(day, 1)) days.push(day);
  return days;
}
