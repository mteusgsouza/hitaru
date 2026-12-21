import type { Clock } from '../shared/clock';
import type { Reminder, ReminderScheduler, TrainingPlanRepository } from '../training/ReminderScheduler';
import { nextOccurrences, type TrainingPlan } from '../training/TrainingPlan';

export interface ScheduleTrainingRemindersDeps {
  plans: TrainingPlanRepository;
  reminders: ReminderScheduler;
  clock: Clock;
}

/** Quantas ocorrências futuras agendar de uma vez (o SO limita notificações pendentes). */
const HORIZON = 14;

/** Salva o plano de treino e (re)agenda seus lembretes. */
export class ScheduleTrainingReminders {
  constructor(private readonly deps: ScheduleTrainingRemindersDeps) {}

  async execute(plan: TrainingPlan): Promise<Reminder[]> {
    await this.deps.plans.save(plan);
    await this.deps.reminders.cancelForPlan(plan.id);
    if (plan.remindBeforeMinutes === null) return [];

    const offsetMs = plan.remindBeforeMinutes * 60_000;
    const now = this.deps.clock.now();
    const reminders = nextOccurrences(plan, now, HORIZON)
      .map((start) => ({
        planId: plan.id,
        fireAt: new Date(start.getTime() - offsetMs),
        title: plan.name,
        body: `Seu treino começa em ${plan.remindBeforeMinutes} min (${plan.durationMinutes} min).`,
      }))
      .filter((r) => r.fireAt.getTime() > now.getTime());

    await this.deps.reminders.schedule(reminders);
    return reminders;
  }
}
