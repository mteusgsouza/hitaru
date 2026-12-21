import type { ReviewLogRepository } from '../review/ReviewLog';
import { startOfDay, type Clock } from '../shared/clock';
import type { TrainingPlanRepository } from '../training/ReminderScheduler';
import { nextOccurrences, occursOn, startOn, type TrainingPlan } from '../training/TrainingPlan';

export type SessionStatus = 'done' | 'upcoming' | 'missed';

export interface AgendaSession {
  plan: TrainingPlan;
  status: SessionStatus;
}

export interface NextTraining {
  plan: TrainingPlan;
  at: Date;
}

export interface Agenda {
  sessions: AgendaSession[];
  next: NextTraining | null;
  plans: TrainingPlan[];
}

/** Treinos de um dia (com situação) e o próximo treino a partir de agora. */
export class GetAgenda {
  constructor(
    private readonly deps: { plans: TrainingPlanRepository; reviewLogs: ReviewLogRepository; clock: Clock },
  ) {}

  async execute(day: Date = this.deps.clock.now()): Promise<Agenda> {
    const now = this.deps.clock.now();
    const plans = await this.deps.plans.findAll();
    const logs = await this.deps.reviewLogs.listSince(startOfDay(day));
    const sameDay = logs.filter((l) => startOfDay(l.reviewedAt).getTime() === startOfDay(day).getTime());
    const studied = new Set(sameDay.map((l) => l.deckId));

    const sessions = plans
      .filter((p) => occursOn(p, day))
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((plan): AgendaSession => {
        const done = plan.deckIds.length === 0 ? studied.size > 0 : plan.deckIds.some((id) => studied.has(id));
        const pending = startOn(plan, day) > now ? 'upcoming' : 'missed';
        return { plan, status: done ? 'done' : pending };
      });

    const upcoming = plans
      .flatMap((plan) => nextOccurrences(plan, now, 1).map((at) => ({ plan, at })))
      .sort((a, b) => a.at.getTime() - b.at.getTime());
    return { sessions, next: upcoming[0] ?? null, plans };
  }
}
