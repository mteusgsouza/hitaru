import type { StudyCalendar } from './calendar';
import type { ModeReport, StudyReport } from './StudyReport';

/** O relatório já calculado, pronto para virar documento. */
export interface ReportDocument {
  report: StudyReport;
  /** Os meses do período. */
  calendars: StudyCalendar[];
  /** Todos os modos, cada um com os próprios números. */
  modes: ModeReport[];
  generatedAt: Date;
}

/** Porta para gerar o PDF: impressão do navegador ou do sistema. */
export interface ReportPrinter {
  print(document: ReportDocument): Promise<void>;
}
