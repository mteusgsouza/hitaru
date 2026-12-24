import type { ActivityKind, CalendarDay, CsvLabels, StudyCalendar } from '@hitaru/core';
import type { CalendarLevel, CalendarMark, MonthCalendarDay } from '@hitaru/ui';
import { monthName } from './format';
import { KIND_LABELS } from './immersionLabels';
import { MODE_LABELS } from './labels';
import { formatDuration, formatNumericDay, shortDuration, toMinutes } from './reportText';

export const ACTIVITY_LABELS: Record<ActivityKind, string> = {
  cards: 'Cards',
  diary: 'Diário',
  exam: 'Simulado',
  challenge: 'Desafio',
};

export const ACTIVITY_MARKS: Record<ActivityKind, CalendarMark> = {
  cards: 'circle',
  diary: 'square',
  exam: 'triangle',
  challenge: 'cross',
};

export const LEVEL_LABELS: Record<CalendarLevel, string> = {
  0: 'Sem tempo',
  1: 'Até 29 min',
  2: '30 a 59 min',
  3: '1h ou mais',
};

export const CSV_LABELS: CsvLabels = {
  columns: ['Data', 'Tipo', 'Modo ou mídia', 'Título', 'Minutos', 'Respostas', 'Acertos'],
  kinds: ACTIVITY_LABELS,
  templates: MODE_LABELS,
  media: KIND_LABELS,
};

export const WEEKDAY_NAMES = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

export function levelOf(totalMs: number): CalendarLevel {
  if (totalMs === 0) return 0;
  const minutes = toMinutes(totalMs);
  if (minutes < 30) return 1;
  return minutes < 60 ? 2 : 3;
}

function dayLabel({ date, totalMs, kinds }: CalendarDay): string {
  const name = `${date.getDate()} de ${monthName(date)}`;
  if (kinds.length === 0) return `${name}: sem atividade`;
  const time = totalMs > 0 ? [formatDuration(totalMs)] : [];
  return `${name}: ${[...time, ...kinds.map((k) => ACTIVITY_LABELS[k].toLocaleLowerCase('pt-BR'))].join(', ')}`;
}

export interface CalendarCells {
  offset: number;
  days: (MonthCalendarDay & { date: Date })[];
}

/** O mês do domínio no formato da grade, com semanas começando na segunda. */
export function calendarCells({ month, days }: StudyCalendar, now: Date): CalendarCells {
  return {
    offset: (month.getDay() + 6) % 7,
    days: days.map((day) => ({
      id: formatNumericDay(day.date),
      date: day.date,
      day: day.date.getDate(),
      value: shortDuration(day.totalMs),
      level: levelOf(day.totalMs),
      marks: day.kinds.map((k) => ACTIVITY_MARKS[k]),
      label: dayLabel(day),
      today: day.date.toDateString() === now.toDateString(),
      disabled: day.date > now,
    })),
  };
}
