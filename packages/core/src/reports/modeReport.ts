import type { CardTemplate } from '../cards/Card';
import { masteryDates, retentionOf, within, type Range } from '../profile/evolution';
import type { ReviewLog } from '../review/ReviewLog';
import type { SrsScheduler } from '../review/SrsScheduler';
import { cappedDuration } from './activity';
import type { ModeReport } from './StudyReport';

export interface ModeReportInput {
  /** Todo o histórico dos cards respondidos no período: o domínio depende das respostas anteriores a ele. */
  logs: ReviewLog[];
  template: CardTemplate;
  range: Range;
  buckets: Range[];
  scheduler: SrsScheduler;
}

export function modeReport({ logs, template, range, buckets, scheduler }: ModeReportInput): ModeReport {
  const inside = within(range);
  const mine = logs.filter((l) => l.template === template && l.reviewedAt < range.end);
  const shown = mine.filter((l) => inside(l.reviewedAt));
  const mastered = masteryDates(mine, scheduler);
  return {
    template,
    timeMs: shown.reduce((sum, l) => sum + cappedDuration(l), 0),
    answers: shown.length,
    newCards: shown.filter((l) => l.phaseBefore === 'new').length,
    mastered: mastered.filter(inside).length,
    retention: retentionOf(shown),
    bars: buckets.map((b) => ({ ...b, answers: shown.filter((l) => within(b)(l.reviewedAt)).length })),
  };
}
