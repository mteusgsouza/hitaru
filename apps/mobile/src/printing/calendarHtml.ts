import { ACTIVITY_KINDS, type StudyCalendar } from '@hitaru/core';
import { CALENDAR_LEVELS, MARK_SIZE, lightTheme, marksPath, marksWidth, type CalendarLevel, type CalendarMark } from '@hitaru/ui';
import { ACTIVITY_LABELS, ACTIVITY_MARKS, LEVEL_LABELS, WEEKDAY_NAMES, calendarCells } from '@/shared/activityLabels';
import { formatMonth } from '@/shared/reportText';
import { html, type Html } from './html';

/** Até aqui cada mês mostra o tempo e as marcas; com mais, uma grade compacta. */
const DETAILED_MONTHS = 2;

const colorsOf = (level: CalendarLevel) => {
  const { background, foreground } = CALENDAR_LEVELS[level];
  return { background: lightTheme.colors[background], foreground: lightTheme.colors[foreground] };
};

const marksSvg = (marks: readonly CalendarMark[]) =>
  html`<svg width="${marksWidth(marks.length)}" height="${MARK_SIZE}" fill="currentColor"><path d="${marksPath(marks)}"/></svg>`;

function monthHtml(calendar: StudyCalendar, now: Date, detailed: boolean): Html {
  const { offset, days } = calendarCells(calendar, now);
  const blanks = Array.from({ length: offset }, () => html`<span></span>`);
  const cells = days.map((day) => {
    const { background, foreground } = colorsOf(day.level);
    const extra = detailed ? html`<small>${day.value}</small>${marksSvg(day.marks)}` : html``;
    return html`<div class="cell ${day.disabled ? 'future' : ''}" style="background:${background};color:${foreground}">${day.day}${extra}</div>`;
  });
  const names = WEEKDAY_NAMES.map((name) => html`<span class="muted">${detailed ? name : name.charAt(0)}</span>`);
  return html`<div class="month"><h2>${formatMonth(calendar.month)}</h2><div class="grid">${names}${blanks}${cells}</div></div>`;
}

const legend = (detailed: boolean): Html => {
  const kinds = detailed
    ? ACTIVITY_KINDS.map((k) => html`<span>${marksSvg([ACTIVITY_MARKS[k]])}${ACTIVITY_LABELS[k]}</span>`)
    : [];
  const levels = ([0, 1, 2, 3] as const).map(
    (l) => html`<span><i class="swatch" style="background:${colorsOf(l).background}"></i>${LEVEL_LABELS[l]}</span>`,
  );
  return html`<div class="legend">${kinds}${levels}</div>`;
};

export function calendarsHtml(calendars: StudyCalendar[], now: Date): Html {
  const detailed = calendars.length <= DETAILED_MONTHS;
  const months = calendars.map((c) => monthHtml(c, now, detailed));
  const layout = calendars.length === 1 ? '' : detailed ? 'columns half' : 'months';
  // Antes dos meses: um ano ocupa a página, e a legenda cairia sozinha na seguinte.
  return html`${legend(detailed)}<div class="${layout}">${months}</div>`;
}
