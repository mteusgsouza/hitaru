import type { CardTemplate } from '../cards/Card';
import { bucketsOf, currentRange, masteryDates, retentionOf, within, type EvolutionPeriod } from '../profile/evolution';
import type { ReviewLogRepository } from '../review/ReviewLog';
import type { SrsScheduler } from '../review/SrsScheduler';
import type { Clock } from '../shared/clock';

export interface Evolution {
  period: EvolutionPeriod;
  template: CardTemplate;
  /** Cards dominados pela primeira vez em cada trecho do gráfico. */
  bars: { start: Date; value: number }[];
  /** Na semana, mês ou ano correntes. */
  mastered: number;
  retention: number | null;
  /** O trecho em que estamos (para destacar no gráfico). */
  current: number;
}

export interface GetEvolutionDeps {
  reviewLogs: ReviewLogRepository;
  scheduler: SrsScheduler;
  clock: Clock;
}

export class GetEvolution {
  constructor(private readonly deps: GetEvolutionDeps) {}

  async execute({ period, template }: { period: EvolutionPeriod; template: CardTemplate }): Promise<Evolution> {
    const now = this.deps.clock.now();
    const logs = (await this.deps.reviewLogs.listSince(new Date(0))).filter((l) => l.template === template);
    const dates = masteryDates(logs, this.deps.scheduler);
    const buckets = bucketsOf(period, now);
    const range = within(currentRange(period, now));
    return {
      period,
      template,
      bars: buckets.map((b) => ({ start: b.start, value: dates.filter(within(b)).length })),
      mastered: dates.filter(range).length,
      retention: retentionOf(logs.filter((l) => range(l.reviewedAt))),
      current: buckets.findIndex((b) => within(b)(now)),
    };
  }
}
