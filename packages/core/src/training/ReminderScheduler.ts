import type { TrainingPlanId } from '../shared/ids';
import type { TrainingPlan } from './TrainingPlan';

export interface Reminder {
  planId: TrainingPlanId;
  fireAt: Date;
  title: string;
  body: string;
}

/** Porta para notificações locais (expo-notifications no celular, Tauri no desktop). */
export interface ReminderScheduler {
  schedule(reminders: Reminder[]): Promise<void>;
  cancelForPlan(planId: TrainingPlanId): Promise<void>;
}

export interface TrainingPlanRepository {
  findAll(): Promise<TrainingPlan[]>;
  save(plan: TrainingPlan): Promise<void>;
}
