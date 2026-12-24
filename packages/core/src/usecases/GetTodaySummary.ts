import type { CardTemplate } from '../cards/Card';
import { templatesOf, type DeckOverview, type ModeCount } from '../progress/DeckOverview';
import { studyStreak } from '../progress/streak';
import { estimatedMinutes } from '../progress/studyTime';
import { loadMoments, type ActivityDeps } from '../reports/activity';
import type { ReviewLog } from '../review/ReviewLog';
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

function summarize(template: CardTemplate, decks: DeckOverview[], logs: ReviewLog[]): ModeSummary {
  const counts = decks.map((d) => d.today[template] ?? { reviews: 0, newCards: 0 });
  const reviews = counts.reduce((sum, c) => sum + c.reviews, 0);
  const newCards = counts.reduce((sum, c) => sum + c.newCards, 0);
  const done = new Set(logs.filter((l) => l.template === template).map((l) => l.cardId)).size;
  return { template, reviews, newCards, done, estimatedMinutes: estimatedMinutes({ reviews, newCards }) };
}

/** Tela "Hoje": carga do dia por modo, decks e sequência. */
export class GetTodaySummary {
  constructor(
    private readonly deps: ActivityDeps & { overviews: GetDeckOverviews; clock: Clock },
  ) {}

  async execute(): Promise<TodaySummary> {
    const now = this.deps.clock.now();
    const decks = await this.deps.overviews.execute();
    const { dates } = await loadMoments(this.deps);
    const todayLogs = await this.deps.reviewLogs.listSince(startOfDay(now));
    const templates = templatesOf(decks.flatMap((d) => d.templates.map((template) => ({ template }))));
    return {
      decks,
      modes: templates.map((t) => summarize(t, decks, todayLogs)),
      streak: studyStreak(dates, now),
    };
  }
}
