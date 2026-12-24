import type { CardTemplate } from '../cards/Card';
import type { PhraseRepository } from '../immersion/repositories';
import { loadActivity, loadMoments, type ActivityDeps } from '../reports/activity';
import { buildStudyReport, shownTemplate, type ReportSource } from '../reports/buildStudyReport';
import { comparedSpan, elapsed, periodAt, type ReportSpan } from '../reports/periods';
import type { StudyReport } from '../reports/StudyReport';
import type { SrsScheduler } from '../review/SrsScheduler';
import type { Clock } from '../shared/clock';
import { addDays } from '../shared/week';

export interface GetStudyReportDeps extends ActivityDeps {
  phrases: PhraseRepository;
  scheduler: SrsScheduler;
  clock: Clock;
}

/**
 * Do banco vêm só as respostas do período, do comparado e dos meses do calendário: o histórico
 * inteiro tem dezenas de milhares. Sem `modes`, traz os cards de todos os modos.
 */
export async function loadReportSource(
  deps: GetStudyReportDeps,
  requested: ReportSpan,
  modes?: { picked?: CardTemplate },
): Promise<ReportSource> {
  const now = deps.clock.now();
  const span = elapsed(requested, now);
  const [compared, firstMonth] = [comparedSpan(requested, now), periodAt('month', span.start)];
  const range = {
    start: compared.start < firstMonth.start ? compared.start : firstMonth.start,
    end: periodAt('month', addDays(span.end, -1)).end,
  };
  const [history, moments, phrases] = await Promise.all([
    loadActivity(deps, range),
    loadMoments(deps),
    deps.phrases.findAll(),
  ]);
  const template = modes && shownTemplate(moments, modes.picked);
  const answered = history.logs.filter(
    (l) => l.reviewedAt >= span.start && l.reviewedAt < span.end && (!modes || l.template === template),
  );
  const cardLogs = await deps.reviewLogs.findByCards([...new Set(answered.map((l) => l.cardId))]);
  return { history, moments, cardLogs, phrases, scheduler: deps.scheduler, now };
}

/** Horas, dias ativos, imersão, um modo de estudo, constância e simulados de um período. */
export class GetStudyReport {
  constructor(private readonly deps: GetStudyReportDeps) {}

  async execute(span: ReportSpan, picked?: CardTemplate): Promise<StudyReport> {
    return buildStudyReport(await loadReportSource(this.deps, span, { picked }), span, picked);
  }
}
