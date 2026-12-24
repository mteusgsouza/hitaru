import { describe, expect, it } from 'vitest';
import { activeDays, longestStreak } from './days';
import { comparedSpan, customSpan, elapsed, periodAt, reportBuckets, shiftSpan } from './periods';

const d = (year: number, month: number, day: number, hour = 0) => new Date(year, month - 1, day, hour);
/** Domingo. */
const now = d(2026, 12, 20, 10);

describe('períodos', () => {
  it('semana começa na segunda e atravessa mês e ano', () => {
    expect(periodAt('week', d(2027, 1, 1, 15))).toMatchObject({ start: d(2026, 12, 28), end: d(2027, 1, 4) });
    expect(periodAt('month', now)).toMatchObject({ start: d(2026, 12, 1), end: d(2027, 1, 1) });
    expect(periodAt('year', now)).toMatchObject({ start: d(2026, 1, 1), end: d(2027, 1, 1) });
  });

  it('anda para o anterior e o seguinte, também no personalizado', () => {
    expect(shiftSpan(periodAt('month', d(2027, 1, 31)), -1)).toMatchObject({ start: d(2026, 12, 1), end: d(2027, 1, 1) });
    expect(shiftSpan(periodAt('month', d(2026, 1, 31)), 1)).toMatchObject({ start: d(2026, 2, 1), end: d(2026, 3, 1) });
    const custom = customSpan(d(2026, 12, 1, 9), d(2026, 12, 10, 8));
    expect(custom).toMatchObject({ start: d(2026, 12, 1), end: d(2026, 12, 11) });
    expect(shiftSpan(custom, -1)).toMatchObject({ start: d(2026, 11, 21), end: d(2026, 12, 1) });
    expect(() => customSpan(d(2026, 12, 2), d(2026, 12, 1))).toThrow('antes do começo');
  });

  it('em andamento, conta até hoje e compara com o mesmo trecho do anterior', () => {
    const month = periodAt('month', now);
    expect(elapsed(month, now)).toMatchObject({ start: d(2026, 12, 1), end: d(2026, 12, 21) });
    expect(comparedSpan(month, now)).toMatchObject({ start: d(2026, 11, 1), end: d(2026, 11, 21) });
    expect(comparedSpan(periodAt('month', d(2026, 11, 5)), now)).toMatchObject({ start: d(2026, 10, 1), end: d(2026, 11, 1) });
    // 30 de março se compara com fevereiro inteiro, sem invadir março.
    expect(comparedSpan(periodAt('month', d(2026, 3, 30)), d(2026, 3, 30))).toMatchObject({ end: d(2026, 3, 1) });
    // 2028 é bissexto: compara até a mesma data, não até o mesmo número de dias.
    expect(comparedSpan(periodAt('year', d(2028, 3, 1)), d(2028, 3, 1))).toMatchObject({ start: d(2027, 1, 1), end: d(2027, 3, 2) });
    expect(comparedSpan(periodAt('year', d(2028, 2, 29)), d(2028, 2, 29))).toMatchObject({ end: d(2027, 3, 1) });
  });

  it('os gráficos usam dias, semanas, meses ou anos', () => {
    expect(reportBuckets(periodAt('week', now)).buckets).toHaveLength(7);
    const month = reportBuckets(elapsed(periodAt('month', now), now));
    expect(month.unit).toBe('week');
    expect(month.buckets.map((b) => b.start.getDate())).toEqual([1, 7, 14]);
    expect(month.buckets[2]!.end).toEqual(d(2026, 12, 21));
    expect(reportBuckets(periodAt('year', now))).toMatchObject({ unit: 'month' });
    expect(reportBuckets(periodAt('year', now)).buckets).toHaveLength(12);
    expect(reportBuckets(customSpan(d(2020, 6, 1), d(2026, 6, 1)))).toMatchObject({ unit: 'year' });
  });
});

describe('dias ativos', () => {
  it('contam pelo dia local, uma vez cada', () => {
    const dates = [d(2026, 12, 20, 23), d(2026, 12, 19, 0), d(2026, 12, 20, 1)];
    expect(activeDays(dates)).toEqual([d(2026, 12, 19), d(2026, 12, 20)]);
  });

  it('maior sequência atravessa mês e ano e ignora repetidos', () => {
    const dates = [d(2026, 12, 30, 9), d(2027, 1, 1, 0), d(2026, 12, 31, 23), d(2026, 12, 31, 8), d(2027, 1, 3)];
    expect(longestStreak(dates)).toBe(3);
    expect(longestStreak([])).toBe(0);
  });
});
