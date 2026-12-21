import type { CardTemplate } from '../cards/Card';
import { templatesOf, type DeckOverview, type ModeCount } from '../progress/DeckOverview';
import { studyStreak } from '../progress/streak';
import type { ReviewLog, ReviewLogRepository } from '../review/ReviewLog';
import { startOfDay, type Clock } from '../shared/clock';
import type { GetDeckOverviews } from './GetDeckOverviews';

export interface ModeSummary extends ModeCount {
  template: CardTemplate;
  /** Cards distintos já respondidos hoje neste modo. */
  done: number;
  estimatedMinutes: number;
}

export interface TodaySummary {
  decks: DeckOverview[];
  modes: ModeSummary[];
  streak: number;
}

const SECONDS_PER_REVIEW = 12;
const SECONDS_PER_NEW = 30;

function summarize(template: CardTemplate, decks: DeckOverview[], logs: ReviewLog[]): ModeSummary {
  const counts = decks.map((d) => d.today[template] ?? { reviews: 0, newCards: 0 });
  const reviews = counts.reduce((sum, c) => sum + c.reviews, 0);
  const newCards = counts.reduce((sum, c) => sum + c.newCards, 0);
  const done = new Set(logs.filter((l) => l.template === template).map((l) => l.cardId)).size;
  const seconds = reviews * SECONDS_PER_REVIEW + newCards * SECONDS_PER_NEW;
  return { template, reviews, newCards, done, estimatedMinutes: Math.ceil(seconds / 60) };
}

/** Tela "Hoje": carga do dia por modo, decks e sequência. */
export class GetTodaySummary {
  constructor(
    private readonly deps: { overviews: GetDeckOverviews; reviewLogs: ReviewLogRepository; clock: Clock },
  ) {}

  async execute(): Promise<TodaySummary> {
    const now = this.deps.clock.now();
    const decks = await this.deps.overviews.execute();
    const logs = await this.deps.reviewLogs.listSince(new Date(0));
    const todayLogs = logs.filter((l) => l.reviewedAt >= startOfDay(now));
    const templates = templatesOf(decks.flatMap((d) => d.templates.map((template) => ({ template }))));
    return {
      decks,
      modes: templates.map((t) => summarize(t, decks, todayLogs)),
      streak: studyStreak(logs.map((l) => l.reviewedAt), now),
    };
  }
}
