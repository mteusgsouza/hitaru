import type { ReviewLog } from '../review/ReviewLog';
import type { SrsScheduler } from '../review/SrsScheduler';
import { newSrsState, type SrsState } from '../review/SrsState';
import { addDays, weekOf } from '../shared/week';
import { isMastered } from './skillCounts';

export type EvolutionPeriod = 'week' | 'month' | 'year';

export interface Range {
  start: Date;
  /** Exclusivo. */
  end: Date;
}

const month = (year: number, index: number) => new Date(year, index, 1);
const MONTHS_SHOWN = 6;

/** Semana: os 7 dias; mês: os últimos 6 meses; ano: os 4 trimestres. */
export function bucketsOf(period: EvolutionPeriod, now: Date): Range[] {
  if (period === 'week') return weekOf(now).map((start) => ({ start, end: addDays(start, 1) }));
  const year = now.getFullYear();
  if (period === 'year') {
    return [0, 3, 6, 9].map((m) => ({ start: month(year, m), end: month(year, m + 3) }));
  }
  return Array.from({ length: MONTHS_SHOWN }, (_, i) => {
    const m = now.getMonth() - MONTHS_SHOWN + 1 + i;
    return { start: month(year, m), end: month(year, m + 1) };
  });
}

/** O intervalo que os totais resumem: a semana, o mês ou o ano correntes. */
export function currentRange(period: EvolutionPeriod, now: Date): Range {
  const buckets = bucketsOf(period, now);
  const last = buckets[buckets.length - 1]!;
  return period === 'month' ? last : { start: buckets[0]!.start, end: last.end };
}

export const within = ({ start, end }: Range) => (date: Date) => date >= start && date < end;

/**
 * Quando cada card foi dominado pela primeira vez, refazendo o histórico no mesmo
 * agendador que o app usa (o log não guarda o intervalo resultante).
 */
export function masteryDates(logs: ReviewLog[], scheduler: SrsScheduler): Date[] {
  const states = new Map<string, SrsState>();
  const mastered = new Map<string, Date>();
  const ordered = [...logs].sort((a, b) => a.reviewedAt.getTime() - b.reviewedAt.getTime());
  for (const log of ordered) {
    const before = states.get(log.cardId) ?? newSrsState(log.reviewedAt);
    const after = scheduler.next(before, log.rating, log.reviewedAt);
    states.set(log.cardId, after);
    if (isMastered(after) && !mastered.has(log.cardId)) mastered.set(log.cardId, log.reviewedAt);
  }
  return [...mastered.values()];
}

/** Acertos nas revisões (cards que já tinham sido aprendidos); null sem revisões. */
export function retentionOf(logs: ReviewLog[]): number | null {
  const reviews = logs.filter((l) => l.phaseBefore === 'review');
  if (reviews.length === 0) return null;
  return reviews.filter((l) => l.rating !== 'again').length / reviews.length;
}
