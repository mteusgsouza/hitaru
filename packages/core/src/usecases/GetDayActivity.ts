import { CARD_TEMPLATES, type CardTemplate } from '../cards/Card';
import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ImmersionEntry } from '../immersion/ImmersionEntry';
import type { PhraseRepository } from '../immersion/repositories';
import type { ChallengeSentence } from '../immersion/WeeklyChallenge';
import type { MockExamResult } from '../jlpt/MockExam';
import {
  cappedDuration,
  loadActivity,
  phrasesOf,
  timeTotals,
  type ActivityDeps,
} from '../reports/activity';
import type { ReviewLog } from '../review/ReviewLog';
import { startOfDay } from '../shared/clock';
import { addDays } from '../shared/week';
import type { TrainingPlan } from '../training/TrainingPlan';
import type { GetAgenda } from './GetAgenda';

export interface ModeActivity {
  template: CardTemplate;
  timeMs: number;
  answers: number;
}

export interface DayActivity {
  date: Date;
  totalMs: number;
  modes: ModeActivity[];
  entries: ImmersionEntry[];
  phrases: CapturedPhrase[];
  exams: MockExamResult[];
  sentences: ChallengeSentence[];
  /** Só os feitos: os planos não guardam histórico, então "perdido" no passado poderia ser falso. */
  trainings: TrainingPlan[];
}

export interface GetDayActivityDeps extends ActivityDeps {
  phrases: PhraseRepository;
  agenda: GetAgenda;
}

export class GetDayActivity {
  constructor(private readonly deps: GetDayActivityDeps) {}

  async execute(day: Date): Promise<DayActivity> {
    const date = startOfDay(day);
    const [shown, phrases, agenda] = await Promise.all([
      loadActivity(this.deps, { start: date, end: addDays(date, 1) }),
      this.deps.phrases.findAll(),
      this.deps.agenda.execute(date),
    ]);
    return {
      date,
      totalMs: timeTotals(shown).totalMs,
      modes: modesOf(shown.logs),
      entries: shown.entries,
      phrases: phrasesOf(shown.entries, phrases),
      exams: shown.exams,
      sentences: shown.sentences,
      trainings: agenda.sessions.filter((s) => s.status === 'done').map((s) => s.plan),
    };
  }
}

function modesOf(logs: ReviewLog[]): ModeActivity[] {
  return CARD_TEMPLATES.map((template) => {
    const mine = logs.filter((l) => l.template === template);
    return { template, answers: mine.length, timeMs: mine.reduce((sum, l) => sum + cappedDuration(l), 0) };
  }).filter((mode) => mode.answers > 0);
}
