import type { Range } from '../profile/evolution';
import {
  activityByDay,
  activityKinds,
  timeTotals,
  type ActivityHistory,
  type ActivityKind,
} from './activity';
import { dayKey, daysOf } from './days';

export interface CalendarDay {
  date: Date;
  totalMs: number;
  /** Vazio = dia sem atividade. Um simulado antigo aparece aqui mesmo sem tempo. */
  kinds: ActivityKind[];
}

export interface StudyCalendar {
  /** Primeiro dia do mês. */
  month: Date;
  days: CalendarDay[];
}

export function calendarDays(range: Range, history: ActivityHistory): CalendarDay[] {
  const byDay = activityByDay(history);
  return daysOf(range).map((date) => {
    const activity = byDay.get(dayKey(date));
    if (!activity) return { date, totalMs: 0, kinds: [] };
    return { date, totalMs: timeTotals(activity).totalMs, kinds: activityKinds(activity) };
  });
}
