import type { ModeReport, ReportDocument, StudyReport } from '@hitaru/core';
import { examLevels, examRows } from '@/shared/examTable';
import { formatCount, percent, plural } from '@/shared/format';
import { COMPREHENSION_OPTIONS, KIND_LABELS, formatMinutes } from '@/shared/immersionLabels';
import { MODE_LABELS } from '@/shared/labels';
import {
  UNIT_LABELS, bucketLabel, comparisonText, formatDates, formatDuration, formatNumericDay, highest, hourBars, spanTitle, weekdayBars,
} from '@/shared/reportText';
import { calendarsHtml } from './calendarHtml';
import { html, type Html } from './html';
import { REPORT_STYLES } from './reportStyles';

/** Quantos simulados de cada nível cabem na largura da tabela. */
const EXAM_COLUMNS = 6;
const BAR_HEIGHT = 48;

const section = (title: string, body: Html, flow = false) =>
  html`<section class="${flow ? 'flow' : ''}"><h2>${title}</h2>${body}</section>`;

const table = (header: readonly string[], rows: readonly (readonly string[])[]) => html`<table>
<tr>${header.map((h) => html`<th>${h}</th>`)}</tr>
${rows.map((row) => html`<tr>${row.map((cell) => html`<td>${cell}</td>`)}</tr>`)}</table>`;

function bars(data: { label: string; value: number }[]): Html {
  const top = highest(data);
  const max = data[top]?.value ?? 1;
  return html`<div class="bars">${data.map(
    ({ label, value }, i) =>
      html`<div>${value > 0 ? formatCount(value) : ''}<i class="${i === top ? 'top' : ''}" style="height:${Math.max(2, Math.round((value / max) * BAR_HEIGHT))}px"></i><span class="muted">${label}</span></div>`,
  )}</div>`;
}

function summary({ totals }: StudyReport): Html {
  const stats = [
    ['Tempo total', formatDuration(totals.totalMs)],
    ['Cards', formatDuration(totals.cardsMs)],
    ['Imersão', formatDuration(totals.immersionMs)],
    ['Simulados', formatDuration(totals.examsMs)],
    [totals.activeDays === 1 ? 'dia ativo' : 'dias ativos', String(totals.activeDays)],
  ] as const;
  return html`<div class="stats">${stats.map(([label, value]) => html`<div><strong>${value}</strong><span class="muted">${label}</span></div>`)}</div>`;
}

function immersion({ immersion: data, unit }: StudyReport): Html {
  if (data.entries === 0) return html`<p class="muted">Nenhum registro no diário.</p>`;
  const longest = data.byKind[0]?.minutes ?? 1;
  const kinds = data.byKind.map(
    ({ kind, minutes }) =>
      html`<div class="line"><span>${KIND_LABELS[kind]}</span><span class="muted">${formatMinutes(minutes)}</span></div><div class="track"><div style="width:${Math.round((minutes / longest) * 100)}%"></div></div>`,
  );
  const works = data.works.map(
    (w) => html`<div class="line"><span>${w.title}</span><span class="muted">${formatMinutes(w.minutes)}</span></div>`,
  );
  const comprehension = data.comprehension.map((c) => [
    bucketLabel(unit, c),
    ...COMPREHENSION_OPTIONS.map((o) => String(c[o.value])),
  ]);
  return html`<div class="columns half"><div><h2>Tempo por tipo</h2>${kinds}<p class="muted">${plural(data.phrases, 'frase anotada', 'frases anotadas')}</p></div>
<div><h2>Títulos com mais tempo</h2>${works}</div></div>
${comprehension.length > 0 ? section(`Compreensão por ${UNIT_LABELS[unit]}, em registros`, table(['', ...COMPREHENSION_OPTIONS.map((o) => o.label)], comprehension)) : ''}`;
}

/** Uma linha por modo, sem total: as métricas de modos diferentes não se somam. */
const modesTable = (modes: ModeReport[]) =>
  table(
    ['Modo', 'Tempo', 'Respostas', 'Cards novos', 'Dominados', 'Acertos nas revisões'],
    modes.map((m) => [
      MODE_LABELS[m.template],
      formatDuration(m.timeMs),
      formatCount(m.answers),
      formatCount(m.newCards),
      formatCount(m.mastered),
      m.retention === null ? '—' : percent(m.retention),
    ]),
  );

function steadiness({ steadiness: data }: StudyReport): Html {
  return html`<p>Sequência atual: ${plural(data.current, 'dia', 'dias')} · maior sequência: ${plural(data.longest, 'dia', 'dias')}</p>
<div class="columns half chart"><div><p class="muted">Minutos por dia da semana, em média</p>${bars(weekdayBars(data.byWeekday))}</div>
<div><p class="muted">Minutos de cards por horário</p>${bars(hourBars(data.byHour))}</div></div>`;
}

const exams = ({ exams: all }: StudyReport): Html[] =>
  examLevels(all).map((level) => {
    const { header, sections, total } = examRows(all.filter((e) => e.level === level).slice(-EXAM_COLUMNS));
    return section(`Simulados ${level}`, table(['', ...header], [...sections, total].map((r) => [r.label, ...r.values])));
  });

/** O corpo do documento; na web ele é impresso dentro da própria página do app. */
export function reportBody({ report, calendars, modes, generatedAt }: ReportDocument): string {
  const { span } = report;
  return html`<div class="report" lang="pt-BR">
<header><div><p class="muted">Relatório de japonês</p><h1>${spanTitle(span, generatedAt)}</h1><p class="muted">${formatDates(span, generatedAt)}</p></div>
<div class="brand"><span lang="ja">浸る</span> Hitaru</div></header>
<section>${summary(report)}<p class="muted">${comparisonText(report, generatedAt)}</p></section>
${section('Calendário', calendarsHtml(calendars, generatedAt), true)}
${section('Imersão', immersion(report))}
${modes.length > 0 ? section('Estudo por modo', modesTable(modes)) : ''}
${section('Constância', steadiness(report))}
${exams(report)}
<footer><span>Tempo de cards: até 60 s por resposta.</span><span>Gerado em ${formatNumericDay(generatedAt)}</span></footer></div>`.text;
}

/** Nome sugerido para o arquivo. */
export const reportName = ({ report, generatedAt }: ReportDocument) =>
  `Hitaru - ${spanTitle(report.span, generatedAt)}`;

/** Página completa, para o conversor do celular. */
export const reportPage = (document: ReportDocument): string =>
  `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:0}${REPORT_STYLES}</style></head><body>${reportBody(document)}</body></html>`;
