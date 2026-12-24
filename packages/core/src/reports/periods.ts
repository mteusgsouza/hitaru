import type { Range } from '../profile/evolution';
import { startOfDay } from '../shared/clock';
import { DomainError } from '../shared/errors';
import { addDays, startOfWeek } from '../shared/week';
import { daysOf } from './days';

export type CalendarPeriod = 'week' | 'month' | 'year';
export type ReportPeriod = CalendarPeriod | 'custom';

export interface ReportSpan extends Range {
  period: ReportPeriod;
}

/** A semana, o mês ou o ano que contém o dia. */
export function periodAt(period: CalendarPeriod, day: Date): ReportSpan {
  if (period === 'week') {
    const start = startOfWeek(day);
    return { period, start, end: addDays(start, 7) };
  }
  const [year, month] = [day.getFullYear(), day.getMonth()];
  if (period === 'year') return { period, start: new Date(year, 0, 1), end: new Date(year + 1, 0, 1) };
  return { period, start: new Date(year, month, 1), end: new Date(year, month + 1, 1) };
}

/** Do primeiro ao último dia, os dois inclusive. */
export function customSpan(first: Date, last: Date): ReportSpan {
  if (last < first) throw new DomainError('invalid_range', 'O fim do período vem antes do começo.');
  return { period: 'custom', start: startOfDay(first), end: startOfDay(addDays(last, 1)) };
}

/** O período vizinho: -1 = anterior, 1 = seguinte. */
export function shiftSpan(span: ReportSpan, step: -1 | 1): ReportSpan {
  if (span.period !== 'custom') return periodAt(span.period, step < 0 ? addDays(span.start, -1) : span.end);
  const length = daysOf(span).length * step;
  return { ...span, start: addDays(span.start, length), end: addDays(span.end, length) };
}

/** Só até hoje: dias que ainda não chegaram não entram em médias nem comparações. */
export function elapsed(span: ReportSpan, now: Date): ReportSpan {
  const tomorrow = startOfDay(addDays(now, 1));
  if (span.end <= tomorrow) return span;
  return { ...span, end: span.start < tomorrow ? tomorrow : span.start };
}

/** Um período em andamento se compara com o mesmo trecho do anterior (1 a 20/12 com 1 a 20/11). */
export function comparedSpan(span: ReportSpan, now: Date): ReportSpan {
  const previous = shiftSpan(span, -1);
  const passed = elapsed(span, now);
  if (passed.end.getTime() === span.end.getTime()) return previous;
  const end = sameStretchEnd(previous, passed);
  return { ...previous, end: end < previous.end ? end : previous.end };
}

function sameStretchEnd(previous: ReportSpan, passed: ReportSpan): Date {
  if (previous.period !== 'year') return addDays(previous.start, daysOf(passed).length);
  // No ano, pela data: um 29 de fevereiro não desloca o trecho.
  const last = addDays(passed.end, -1);
  const lastOfMonth = new Date(previous.start.getFullYear(), last.getMonth() + 1, 0).getDate();
  return new Date(previous.start.getFullYear(), last.getMonth(), Math.min(last.getDate(), lastOfMonth) + 1);
}

export type BucketUnit = 'day' | 'week' | 'month' | 'year';

const MAX_DAYS = 7;
const MAX_WEEKLY_DAYS = 62;
const MAX_MONTHLY_DAYS = 731;

function unitFor(days: number): BucketUnit {
  if (days <= MAX_DAYS) return 'day';
  if (days <= MAX_WEEKLY_DAYS) return 'week';
  return days <= MAX_MONTHLY_DAYS ? 'month' : 'year';
}

const nextStart = (unit: BucketUnit, from: Date): Date =>
  unit === 'day' ? addDays(from, 1) : periodAt(unit, from).end;

/** Os trechos dos gráficos: dias, semanas, meses ou anos, conforme o tamanho do período. */
export function reportBuckets(range: Range): { unit: BucketUnit; buckets: Range[] } {
  const unit = unitFor(daysOf(range).length);
  const buckets: Range[] = [];
  for (let start = range.start; start < range.end; ) {
    const next = nextStart(unit, start);
    const end = next < range.end ? next : range.end;
    buckets.push({ start, end });
    start = end;
  }
  return { unit, buckets };
}
