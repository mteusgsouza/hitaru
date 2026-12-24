import { customSpan, elapsed, periodAt, shiftSpan, addDays, type CardTemplate, type ReportPeriod, type ReportSpan } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';

/** Período, modo e mês do calendário escolhidos, com os dados de cada um. */
export function useReport() {
  const { getStudyReport, getStudyCalendar, clock } = useServices();
  const now = clock.now();
  const [span, setSpan] = useState<ReportSpan>(() => periodAt('month', now));
  const [template, setTemplate] = useState<CardTemplate | undefined>(undefined);
  const [month, setMonth] = useState(() => periodAt('month', now).start);

  const loadReport = useCallback(() => getStudyReport.execute(span, template), [getStudyReport, span, template]);
  const loadCalendar = useCallback(() => getStudyCalendar.execute(month), [getStudyCalendar, month]);
  const report = useAsyncData(loadReport);
  const calendar = useAsyncData(loadCalendar);

  /** O calendário acompanha o período: mostra o mês do último dia dele. */
  const show = (next: ReportSpan) => {
    setSpan(next);
    setMonth(periodAt('month', addDays(elapsed(next, now).end, -1)).start);
  };
  const pickPeriod = (period: ReportPeriod) => {
    const last = addDays(elapsed(span, now).end, -1);
    show(period === 'custom' ? customSpan(span.start, last) : periodAt(period, last));
  };
  const monthSpan = periodAt('month', month);
  return {
    now,
    span,
    report: report.data,
    calendar: calendar.data,
    error: report.error ?? calendar.error,
    pickPeriod,
    pickDates: (first: Date, last: Date) => show(customSpan(first, last)),
    step: (direction: -1 | 1) => show(shiftSpan(span, direction)),
    canStepForward: span.end <= now,
    pickMode: setTemplate,
    stepMonth: (direction: -1 | 1) => setMonth(shiftSpan(monthSpan, direction).start),
    canStepMonthForward: monthSpan.end <= now,
  };
}

export type ReportState = ReturnType<typeof useReport>;
