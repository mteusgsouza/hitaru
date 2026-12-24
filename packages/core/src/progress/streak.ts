import { startOfDay } from '../shared/clock';

const previousDay = (day: Date) => {
  const d = new Date(day);
  d.setDate(d.getDate() - 1);
  return d;
};

/** Dias seguidos com atividade. Um dia ainda em aberto (hoje sem nada) não quebra a sequência. */
export function studyStreak(activityDates: Date[], now: Date): number {
  const days = new Set(activityDates.map((d) => startOfDay(d).getTime()));
  let cursor = startOfDay(now);
  if (!days.has(cursor.getTime())) cursor = previousDay(cursor);

  let streak = 0;
  while (days.has(cursor.getTime())) {
    streak += 1;
    cursor = previousDay(cursor);
  }
  return streak;
}
