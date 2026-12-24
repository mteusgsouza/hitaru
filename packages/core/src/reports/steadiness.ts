import type { Range } from '../profile/evolution';
import { studyStreak } from '../progress/streak';
import { activityByDay, cappedDuration, timeTotals, type ActivityHistory } from './activity';
import { dayKey, daysOf, longestStreak } from './days';
import type { SteadinessReport } from './StudyReport';

const BAND_HOURS = 4;

/** `shown` é o que houve em `range`; as sequências usam os dias ativos desde o começo. */
export function steadinessReport(
  { dates, shown, range }: { dates: Date[]; shown: ActivityHistory; range: Range },
  now: Date,
): SteadinessReport {
  return {
    current: studyStreak(dates, now),
    longest: longestStreak(dates),
    byWeekday: weekdayAverages(shown, range),
    byHour: hourBands(shown),
  };
}

function weekdayAverages(shown: ActivityHistory, range: Range): number[] {
  const byDay = activityByDay(shown);
  const totals = Array.from({ length: 7 }, () => ({ ms: 0, days: 0 }));
  for (const day of daysOf(range)) {
    const total = totals[day.getDay()]!;
    const activity = byDay.get(dayKey(day));
    total.days += 1;
    total.ms += activity ? timeTotals(activity).totalMs : 0;
  }
  return totals.map(({ ms, days }) => (days === 0 ? 0 : ms / days));
}

function hourBands({ logs }: ActivityHistory): SteadinessReport['byHour'] {
  const bands = Array.from({ length: 24 / BAND_HOURS }, (_, i) => ({ from: i * BAND_HOURS, timeMs: 0 }));
  for (const log of logs) bands[Math.floor(log.reviewedAt.getHours() / BAND_HOURS)]!.timeMs += cappedDuration(log);
  return bands;
}
