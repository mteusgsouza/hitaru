import { addDays, type BucketUnit, type ReportSpan, type StudyReport } from '@hitaru/core';
import { monthName, monthShort } from './format';
import { formatMinutes } from './immersionLabels';

type Dates = Pick<ReportSpan, 'start' | 'end'>;

const MINUTE = 60_000;

export const toMinutes = (ms: number) => Math.round(ms / MINUTE);

/** "42 min", "1h 25"; um tempo que arredondaria para zero vira "< 1 min". */
export function formatDuration(ms: number): string {
  const minutes = toMinutes(ms);
  return ms > 0 && minutes === 0 ? '< 1 min' : formatMinutes(minutes);
}

/** Como em `formatDuration`, mas cabe numa célula do calendário: "42m". */
export const shortDuration = (ms: number) => (ms === 0 ? '' : formatDuration(ms).replace(' min', 'm').replace('< ', '<'));

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Dezembro 2026". */
export const formatMonth = (d: Date) => `${capitalize(monthName(d))} ${d.getFullYear()}`;

const dayAndMonth = (d: Date) => `${d.getDate()} de ${monthName(d)}`;

/** "1 a 20 de dezembro"; o ano aparece quando não é o atual. */
export function formatDates({ start, end }: Dates, now: Date): string {
  const last = addDays(end, -1);
  const yearOf = (d: Date) => ` de ${d.getFullYear()}`;
  if (start.getFullYear() !== last.getFullYear()) {
    return `${dayAndMonth(start)}${yearOf(start)} a ${dayAndMonth(last)}${yearOf(last)}`;
  }
  const year = last.getFullYear() === now.getFullYear() ? '' : yearOf(last);
  if (start.getMonth() !== last.getMonth()) return `${dayAndMonth(start)} a ${dayAndMonth(last)}${year}`;
  if (start.getDate() === last.getDate()) return `${dayAndMonth(last)}${year}`;
  return `${start.getDate()} a ${dayAndMonth(last)}${year}`;
}

export function spanTitle({ period, start, end }: ReportSpan, now: Date): string {
  if (period === 'month') return formatMonth(start);
  if (period === 'year') return String(start.getFullYear());
  return formatDates({ start, end }, now);
}

/** "44 min a mais que no período anterior (1 a 20 de novembro)". */
export function comparisonText({ totals, compared }: Pick<StudyReport, 'totals' | 'compared'>, now: Date): string {
  const dates = formatDates(compared.span, now);
  if (compared.totals.totalMs === 0) return `Nenhum tempo registrado no período anterior (${dates})`;
  const difference = toMinutes(totals.totalMs) - toMinutes(compared.totals.totalMs);
  if (difference === 0) return `Mesmo tempo do período anterior (${dates})`;
  const direction = difference > 0 ? 'a mais' : 'a menos';
  return `${formatMinutes(Math.abs(difference))} ${direction} que no período anterior (${dates})`;
}

const dayMonth = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;

/** Rótulo curto de um trecho dos gráficos: "14/12", "14–20/12", "dez" ou "2026". */
export function bucketLabel(unit: BucketUnit, { start, end }: Dates): string {
  if (unit === 'year') return String(start.getFullYear());
  if (unit === 'month') return monthShort(start);
  const last = addDays(end, -1);
  if (start.getTime() === last.getTime()) return dayMonth(start);
  return start.getMonth() === last.getMonth() ? `${start.getDate()}–${dayMonth(last)}` : `${dayMonth(start)}–${dayMonth(last)}`;
}

export const UNIT_LABELS: Record<BucketUnit, string> = { day: 'dia', week: 'semana', month: 'mês', year: 'ano' };

/** DD/MM/AAAA; null se não for uma data que existe. */
export function parseDay(text: string): Date | null {
  const match = /^\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})\s*$/.exec(text);
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  // O Date lê os anos de 0 a 99 como 1900 a 1999.
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

export const formatNumericDay = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

/** Minutos arredondados de cada barra, de segunda a domingo. */
export const weekdayBars = (byWeekday: readonly number[]) =>
  ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((label, i) => ({ label, value: toMinutes(byWeekday[(i + 1) % 7] ?? 0) }));

export const hourBars = (byHour: StudyReport['steadiness']['byHour']) =>
  byHour.map(({ from, timeMs }) => ({ label: `${from}–${from + 4}h`, value: toMinutes(timeMs) }));

/** A maior barra; -1 se todas estão zeradas. */
export function highest(bars: readonly { value: number }[]): number {
  const max = Math.max(0, ...bars.map((b) => b.value));
  return max === 0 ? -1 : bars.findIndex((b) => b.value === max);
}

/** A data no endereço da tela do dia: "2026-12-19". */
export const dayParam = (d: Date) => formatNumericDay(d).split('/').reverse().join('-');

export const dayOfParam = (param: string) => parseDay(param.split('-').reverse().join('/'));
