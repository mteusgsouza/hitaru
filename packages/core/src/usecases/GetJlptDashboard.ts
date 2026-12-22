import type { CatalogGateway } from '../catalog/CatalogGateway';
import { buildDailyPlan, JLPT_MODE, type PlanStep } from '../jlpt/dailyPlan';
import type { MockExamRepository, MockExamResult } from '../jlpt/MockExam';
import { sectionReadiness, weakestSection, type JlptSection, type SectionReadiness } from '../jlpt/sections';
import type { JlptLevel } from '../profile/Goal';
import type { GoalRepository } from '../profile/repositories';
import { startOfDay, type Clock } from '../shared/clock';
import type { EstimateJlptReadiness } from './EstimateJlptReadiness';
import type { GetDeckOverviews } from './GetDeckOverviews';
import { examDecks } from './StartMockExam';

export interface JlptDashboard {
  level: JlptLevel;
  /** A mesma prontidão do perfil: vocabulário, kanji e gramática. */
  readiness: number;
  sections: SectionReadiness[];
  weakest: JlptSection | null;
  /** Prova do objetivo do usuário, se for deste nível e tiver data. */
  exam: { date: Date; daysLeft: number } | null;
  plan: PlanStep[];
  planMinutes: number;
  lastExam: MockExamResult | null;
  /** Já existe conteúdo para montar um simulado deste nível? */
  examAvailable: boolean;
}

export interface GetJlptDashboardDeps {
  estimate: EstimateJlptReadiness;
  overviews: GetDeckOverviews;
  goals: GoalRepository;
  exams: MockExamRepository;
  catalog: CatalogGateway;
  clock: Clock;
}

const DAY = 86_400_000;

export class GetJlptDashboard {
  constructor(private readonly deps: GetJlptDashboardDeps) {}

  /** Sem nível escolhido, usa o do objetivo ou o próximo a alcançar. */
  async execute(picked?: JlptLevel): Promise<JlptDashboard> {
    const [estimate, overviews, goals] = await Promise.all([
      this.deps.estimate.execute(JLPT_MODE),
      this.deps.overviews.execute(),
      this.deps.goals.findAll(),
    ]);
    const goal = goals.find((g) => g.kind === 'jlpt');
    const level = picked ?? goal?.level ?? estimate.next ?? 'N1';
    const [exams, decks] = await Promise.all([this.deps.exams.findByLevel(level), examDecks(this.deps.catalog, level)]);

    const sections = sectionReadiness(level, estimate.skills);
    const plan = buildDailyPlan(overviews, sections);
    return {
      level,
      readiness: estimate.byLevel[level],
      sections,
      weakest: weakestSection(sections),
      exam: goal?.level === level && goal.targetDate ? this.countdown(goal.targetDate) : null,
      plan,
      planMinutes: plan.reduce((sum, step) => sum + step.minutes, 0),
      lastExam: exams[0] ?? null,
      examAvailable: decks.length > 0,
    };
  }

  private countdown(date: Date) {
    const days = Math.round((startOfDay(date).getTime() - startOfDay(this.deps.clock.now()).getTime()) / DAY);
    return { date, daysLeft: Math.max(0, days) };
  }
}
