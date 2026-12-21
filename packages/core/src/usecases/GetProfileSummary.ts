import type { CardTemplate } from '../cards/Card';
import type { ImmersionRepository } from '../immersion/repositories';
import type { Goal } from '../profile/Goal';
import type { GoalRepository, LearnerProfileRepository } from '../profile/repositories';
import { kanjiIn, notesWhere, type LibraryDeps } from '../profile/skillCounts';
import { templatesOf } from '../progress/DeckOverview';
import { studyStreak } from '../progress/streak';
import type { ReviewLogRepository } from '../review/ReviewLog';
import type { Clock } from '../shared/clock';
import type { EstimateJlptReadiness, JlptReadiness } from './EstimateJlptReadiness';
import type { GetWeeklyImmersion } from './GetWeeklyImmersion';

export interface GoalProgress {
  goal: Goal;
  /** 0 a 1; null para interesses, que não se medem. */
  progress: number | null;
  /** Kanji já escritos (só no objetivo de escrita). */
  current: number | null;
}

export interface ProfileSummary {
  template: CardTemplate;
  /** Modos que o usuário tem em decks; cada um tem métricas próprias. */
  templates: CardTemplate[];
  /** Primeiro dia com alguma atividade. */
  since: Date | null;
  streak: number;
  readiness: JlptReadiness;
  goals: GoalProgress[];
  week: { totalMinutes: number; goalMinutes: number };
}

export interface GetProfileSummaryDeps extends LibraryDeps {
  immersion: ImmersionRepository;
  reviewLogs: ReviewLogRepository;
  goals: GoalRepository;
  learner: LearnerProfileRepository;
  estimate: EstimateJlptReadiness;
  weekly: GetWeeklyImmersion;
  clock: Clock;
}

export class GetProfileSummary {
  constructor(private readonly deps: GetProfileSummaryDeps) {}

  async execute(picked?: CardTemplate): Promise<ProfileSummary> {
    const templates = await this.templates();
    const template = picked && templates.includes(picked) ? picked : (templates[0] ?? 'recognition');
    const [logs, goals, readiness, week, written, since] = await Promise.all([
      this.deps.reviewLogs.listSince(new Date(0)),
      this.deps.goals.findAll(),
      this.deps.estimate.execute(template),
      this.deps.weekly.execute(),
      this.writtenKanji(),
      this.since(),
    ]);
    return {
      template,
      templates,
      since,
      streak: studyStreak(logs.map((l) => l.reviewedAt), this.deps.clock.now()),
      readiness,
      goals: goals.map((goal) => progressOfGoal(goal, readiness, written)),
      week: { totalMinutes: week.totalMinutes, goalMinutes: week.goalMinutes },
    };
  }

  private async since(): Promise<Date | null> {
    const [logs, entries, profile] = await Promise.all([
      this.deps.reviewLogs.listSince(new Date(0)),
      this.deps.immersion.findAll(),
      this.deps.learner.load(),
    ]);
    const dates = [...logs.map((l) => l.reviewedAt), ...entries.map((e) => e.consumedAt)];
    if (profile) dates.push(profile.onboardedAt);
    return dates.length > 0 ? new Date(Math.min(...dates.map((d) => d.getTime()))) : null;
  }

  private async templates(): Promise<CardTemplate[]> {
    const decks = await this.deps.decks.findAll();
    const cards = await Promise.all(decks.map((d) => this.deps.cards.findByDeck(d.id)));
    return templatesOf(cards.flat());
  }

  /** Kanji distintos já praticados no modo de escrita. */
  private async writtenKanji(): Promise<number> {
    const groups = await notesWhere(this.deps, (c) => c.template === 'writing' && c.srs.phase !== 'new');
    return new Set(groups.flatMap((g) => g.notes.flatMap((n) => kanjiIn(n.fields.expression)))).size;
  }
}

function progressOfGoal(goal: Goal, readiness: JlptReadiness, written: number): GoalProgress {
  if (goal.kind === 'jlpt') return { goal, progress: readiness.byLevel[goal.level], current: null };
  if (goal.kind === 'writtenKanji') {
    return { goal, progress: Math.min(1, written / goal.target), current: written };
  }
  return { goal, progress: null, current: null };
}
