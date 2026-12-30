import { customSpan, periodAt } from '@hitaru/core';
import { calendarCells, levelOf } from './activityLabels';
import { formatCount } from './format';
import {
  bucketLabel, comparisonText, dayOfParam, dayParam, formatDates, formatDuration, highest, parseDay, shortDuration, spanTitle, weekdayBars,
} from './reportText';

const MIN = 60_000;
const now = new Date(2026, 11, 20, 10);
const d = (year: number, month: number, day: number) => new Date(year, month - 1, day);

const totals = (minutes: number) => ({ cardsMs: 0, immersionMs: 0, examsMs: 0, totalMs: minutes * MIN, activeDays: 1 });
const compared = (minutes: number) => ({ span: customSpan(d(2026, 11, 1), d(2026, 11, 20)), totals: totals(minutes) });

describe('textos dos relatórios', () => {
  it('escreve durações, também as que arredondariam para zero', () => {
    expect([0, 12_000, 42 * MIN, 85 * MIN].map(formatDuration)).toEqual(['0 min', '< 1 min', '42 min', '1h 25']);
    expect([0, 12_000, 42 * MIN, 85 * MIN].map(shortDuration)).toEqual(['', '<1m', '42m', '1h 25']);
    expect([7, 1560, 1234567].map(formatCount)).toEqual(['7', '1.560', '1.234.567']);
  });

  it('escreve o período, com o ano só quando não é o atual', () => {
    expect(formatDates(customSpan(d(2026, 12, 1), d(2026, 12, 20)), now)).toBe('1 a 20 de dezembro');
    expect(formatDates(customSpan(d(2026, 11, 30), d(2026, 12, 6)), now)).toBe('30 de novembro a 6 de dezembro');
    expect(formatDates(customSpan(d(2025, 5, 2), d(2025, 5, 2)), now)).toBe('2 de maio de 2025');
    expect(formatDates(periodAt('week', d(2027, 1, 1)), now)).toBe('28 de dezembro de 2026 a 3 de janeiro de 2027');
    expect(spanTitle(periodAt('month', now), now)).toBe('Dezembro 2026');
    expect(spanTitle(periodAt('year', now), now)).toBe('2026');
  });

  it('compara com o período anterior', () => {
    const text = (current: number, before: number) => comparisonText({ totals: totals(current), compared: compared(before) }, now);
    expect(text(100, 56)).toBe('44 min a mais que no período anterior (1 a 20 de novembro)');
    expect(text(56, 156)).toBe('1h 40 a menos que no período anterior (1 a 20 de novembro)');
    expect(text(10, 10)).toBe('Mesmo tempo do período anterior (1 a 20 de novembro)');
    expect(text(10, 0)).toBe('Nenhum tempo registrado no período anterior (1 a 20 de novembro)');
  });

  it('rotula os trechos dos gráficos e destaca o maior', () => {
    expect(bucketLabel('week', customSpan(d(2026, 12, 14), d(2026, 12, 20)))).toBe('14–20/12');
    expect(bucketLabel('week', customSpan(d(2026, 11, 30), d(2026, 12, 6)))).toBe('30/11–6/12');
    expect(bucketLabel('day', customSpan(d(2026, 12, 14), d(2026, 12, 14)))).toBe('14/12');
    expect(bucketLabel('month', periodAt('month', now))).toBe('dez');
    const bars = weekdayBars([7 * MIN, 1 * MIN, 0, 0, 0, 0, 6 * MIN]);
    expect(bars.map((b) => b.value)).toEqual([1, 0, 0, 0, 0, 6, 7]);
    expect(highest(bars)).toBe(6);
    expect(highest([{ value: 0 }])).toBe(-1);
  });

  it('lê só datas que existem', () => {
    expect(parseDay('1/12/2026')).toEqual(d(2026, 12, 1));
    expect(parseDay('31/02/2026')).toBeNull();
    expect(parseDay('01/01/0001')).toBeNull();
    expect(parseDay('dezembro')).toBeNull();
    expect(dayOfParam(dayParam(d(2026, 2, 3)))).toEqual(d(2026, 2, 3));
  });
});

describe('calendário', () => {
  it('traduz tempo em intensidade', () => {
    expect([0, 1_000, 29 * MIN, 30 * MIN, 59 * MIN, 60 * MIN].map(levelOf)).toEqual([0, 1, 1, 2, 2, 3]);
  });

  it('alinha a semana na segunda e descreve cada dia por escrito', () => {
    const month = { month: d(2026, 12, 1), days: [
      { date: d(2026, 12, 19), totalMs: 86 * MIN, kinds: ['cards' as const, 'exam' as const] },
      { date: d(2026, 12, 20), totalMs: 0, kinds: ['exam' as const] },
      { date: d(2026, 12, 21), totalMs: 0, kinds: [] },
    ] };
    const { offset, days } = calendarCells(month, now);
    expect(offset).toBe(1);
    expect(days.map((day) => day.label)).toEqual([
      '19 de dezembro: 1h 26, cards, simulado',
      '20 de dezembro: simulado',
      '21 de dezembro: sem atividade',
    ]);
    expect(days.map((day) => [day.today, day.disabled])).toEqual([[false, false], [true, false], [false, true]]);
  });
});
