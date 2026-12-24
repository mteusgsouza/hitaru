import type { FileExchange } from '../anki/ports';
import type { DeckRepository } from '../decks/DeckRepository';
import { activityWithin } from '../reports/activity';
import { activityCsv, isoDay, type CsvLabels } from '../reports/activityCsv';
import { buildStudyReport, type ReportSource } from '../reports/buildStudyReport';
import { calendarDays, type StudyCalendar } from '../reports/calendar';
import { modeReport } from '../reports/modeReport';
import { elapsed, periodAt, reportBuckets, type ReportSpan } from '../reports/periods';
import type { ReportPrinter } from '../reports/ReportPrinter';
import { DomainError } from '../shared/errors';
import { utf8 } from '../shared/utf8';
import { addDays } from '../shared/week';
import { loadReportSource, type GetStudyReportDeps } from './GetStudyReport';
import type { Cloud } from './SyncProgress';

export type ReportFormat = 'csv' | 'pdf';

export interface ExportStudyReportDeps extends GetStudyReportDeps {
  decks: DeckRepository;
  files: FileExchange;
  printer: ReportPrinter;
  csvLabels: CsvLabels;
  /** null = build sem contas: exportar fica livre. */
  cloud: Cloud | null;
}

/** CSV: uma linha por atividade. PDF: o resumo do período, com calendário e gráficos. Pede conta, mas não internet. */
export class ExportStudyReport {
  constructor(private readonly deps: ExportStudyReportDeps) {}

  async execute(requested: ReportSpan, format: ReportFormat): Promise<void> {
    const { cloud } = this.deps;
    if (cloud && !(await cloud.auth.hasSession())) {
      throw new DomainError('signed_out', 'Entre na sua conta para exportar o relatório.');
    }
    const source = await loadReportSource(this.deps, requested);
    if (format === 'csv') await this.csv(source, elapsed(requested, source.now));
    else await this.pdf(source, requested);
  }

  private async csv({ history }: ReportSource, span: ReportSpan): Promise<void> {
    const titles = new Map((await this.deps.decks.findAll()).map((d) => [d.id as string, d.title]));
    const text = activityCsv(activityWithin(span, history), (id) => titles.get(id) ?? '', this.deps.csvLabels);
    const name = `hitaru-${isoDay(span.start)}-a-${isoDay(addDays(span.end, -1))}.csv`;
    await this.deps.files.deliver({ name, bytes: utf8(text) });
  }

  private async pdf(source: ReportSource, requested: ReportSpan): Promise<void> {
    const { history, moments, cardLogs, scheduler, now } = source;
    const span = elapsed(requested, now);
    const { buckets } = reportBuckets(span);
    const answered = new Set(activityWithin(span, history).logs.map((l) => l.template));
    await this.deps.printer.print({
      report: buildStudyReport(source, requested),
      calendars: monthsOf(span).map((month) => monthCalendar(month, source)),
      modes: moments.templates.filter((t) => answered.has(t)).map((template) =>
        modeReport({ logs: cardLogs, template, range: span, buckets, scheduler }),
      ),
      generatedAt: now,
    });
  }
}

function monthsOf(span: ReportSpan): ReportSpan[] {
  const months: ReportSpan[] = [];
  for (let month = periodAt('month', span.start); month.start < span.end; month = periodAt('month', month.end)) {
    months.push(month);
  }
  return months;
}

const monthCalendar = (month: ReportSpan, { history }: ReportSource): StudyCalendar => ({
  month: month.start,
  days: calendarDays(month, activityWithin(month, history)),
});
