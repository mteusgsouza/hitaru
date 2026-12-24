import type { ReminderScheduler, TrainingPlanRepository } from '../training/ReminderScheduler';
import type { TrainingPlan } from '../training/TrainingPlan';
import type { RefreshReminders } from './RefreshReminders';

export interface ScheduleTrainingRemindersDeps {
  plans: TrainingPlanRepository;
  reminders: ReminderScheduler;
  refresh: RefreshReminders;
}

/** Salva planos de treino e refaz os lembretes. */
export class ScheduleTrainingReminders {
  constructor(private readonly deps: ScheduleTrainingRemindersDeps) {}

  async execute(...plans: TrainingPlan[]): Promise<void> {
    for (const plan of plans) await this.deps.plans.save(plan);
    if (plans.some((p) => p.remindBeforeMinutes !== null)) await this.deps.reminders.requestPermission();
    await this.deps.refresh.execute();
  }
}
