import type { CardTemplate } from '../cards/Card';
import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ReviewLog } from '../review/ReviewLog';
import type { SrsScheduler } from '../review/SrsScheduler';
import { activityByDay, activityWithin, timeTotals, type ActivityHistory, type ActivityMoments } from './activity';
import { immersionReport } from './immersionReport';
import { modeReport } from './modeReport';
import { comparedSpan, elapsed, reportBuckets, type ReportSpan } from './periods';
import { steadinessReport } from './steadiness';
import type { ReportTotals, StudyReport } from './StudyReport';

export interface ReportSource {
  /** O que houve no período, no comparado e nos meses do calendário. */
  history: ActivityHistory;
  moments: ActivityMoments;
  /** Todo o histórico dos cards respondidos no período. */
  cardLogs: ReviewLog[];
  phrases: CapturedPhrase[];
  scheduler: SrsScheduler;
  now: Date;
}

const totalsOf = (shown: ActivityHistory): ReportTotals => ({
  ...timeTotals(shown),
  activeDays: activityByDay(shown).size,
});

/** O modo pedido ou, se ele nunca foi estudado, o primeiro que foi. */
export const shownTemplate = ({ templates }: ActivityMoments, picked?: CardTemplate): CardTemplate | undefined =>
  picked && templates.includes(picked) ? picked : templates[0];

export function buildStudyReport(source: ReportSource, requested: ReportSpan, picked?: CardTemplate): StudyReport {
  const { history, moments, cardLogs, phrases, scheduler, now } = source;
  const span = elapsed(requested, now);
  const shown = activityWithin(span, history);
  const compared = comparedSpan(requested, now);
  const { unit, buckets } = reportBuckets(span);
  const template = shownTemplate(moments, picked);
  return {
    span,
    unit,
    totals: totalsOf(shown),
    compared: { span: compared, totals: totalsOf(activityWithin(compared, history)) },
    immersion: immersionReport(shown.entries, phrases, buckets),
    templates: moments.templates,
    study: template ? modeReport({ logs: cardLogs, template, range: span, buckets, scheduler }) : null,
    steadiness: steadinessReport({ dates: moments.dates, shown, range: span }, now),
    exams: [...shown.exams].sort((a, b) => a.takenAt.getTime() - b.takenAt.getTime()),
  };
}
