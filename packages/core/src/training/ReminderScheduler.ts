import type { TrainingPlanId } from '../shared/ids';
import type { TrainingPlan } from './TrainingPlan';

export type ReminderKind = 'training' | 'streak' | 'challenge';

export interface Reminder {
  /** O mesmo aviso mantém o id ao ser recalculado. */
  id: string;
  kind: ReminderKind;
  fireAt: Date;
  title: string;
  body: string;
}

/** Porta para notificações locais (expo-notifications no celular, Tauri no desktop). */
export interface ReminderScheduler {
  /** false = este aparelho não mostra notificações (web). */
  readonly supported: boolean;
  permitted(): Promise<boolean>;
  /** Pergunta se ainda não perguntou. Devolve se ficou permitido. */
  requestPermission(): Promise<boolean>;
  /** Deixa agendados exatamente estes avisos. */
  replaceAll(reminders: Reminder[]): Promise<void>;
}

/** Avisos além dos treinos. Valem só para este aparelho. */
export interface ReminderSettings {
  /** À noite, se a sequência de dias vai quebrar. */
  streak: boolean;
  /** Na sexta, se falta terminar os desafios da semana. */
  challenge: boolean;
}

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { streak: true, challenge: true };

export interface ReminderSettingsRepository {
  /** null enquanto o usuário não mudou nada. */
  load(): Promise<ReminderSettings | null>;
  save(settings: ReminderSettings): Promise<void>;
}

export interface TrainingPlanRepository {
  findAll(): Promise<TrainingPlan[]>;
  save(plan: TrainingPlan): Promise<void>;
  delete(id: TrainingPlanId): Promise<void>;
}
