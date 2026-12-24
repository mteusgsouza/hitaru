import type { ReviewLogRepository } from '../review/ReviewLog';
import type { Clock } from '../shared/clock';
import { challengeReminders, streakReminder, trainingReminders, upcoming } from '../training/buildReminders';
import {
  DEFAULT_REMINDER_SETTINGS,
  type Reminder,
  type ReminderScheduler,
  type ReminderSettings,
  type ReminderSettingsRepository,
  type TrainingPlanRepository,
} from '../training/ReminderScheduler';
import type { GetWeeklyChallenge } from './GetWeeklyChallenge';

export interface RefreshRemindersDeps {
  plans: TrainingPlanRepository;
  reviewLogs: ReviewLogRepository;
  reminderSettings: ReminderSettingsRepository;
  reminders: ReminderScheduler;
  challenge: GetWeeklyChallenge;
  clock: Clock;
}

/**
 * Refaz todos os avisos a partir do estado atual. Chame depois de qualquer coisa que os mude:
 * treino salvo, estudo feito, dados de outro aparelho.
 */
export class RefreshReminders {
  private last: Promise<unknown> = Promise.resolve();

  constructor(private readonly deps: RefreshRemindersDeps) {}

  /** Uma vez de cada: duas ao mesmo tempo poderiam deixar valendo a mais antiga. */
  execute(): Promise<Reminder[]> {
    const run = this.last.then(() => this.refresh());
    this.last = run.catch(() => undefined);
    return run;
  }

  private async refresh(): Promise<Reminder[]> {
    const { reminders, clock } = this.deps;
    if (!reminders.supported) return [];
    const now = clock.now();
    const wanted = upcoming(await this.build(now), now);
    await reminders.replaceAll(wanted);
    return wanted;
  }

  private async build(now: Date): Promise<Reminder[]> {
    const { plans, reviewLogs, reminderSettings, challenge } = this.deps;
    const settings = (await reminderSettings.load()) ?? DEFAULT_REMINDER_SETTINGS;
    const result = (await plans.findAll()).flatMap((plan) => trainingReminders(plan, now));
    if (settings.streak) {
      const logs = await reviewLogs.listSince(new Date(0));
      result.push(...streakReminder(logs.map((l) => l.reviewedAt), now));
    }
    if (settings.challenge) {
      const view = await challenge.execute();
      if (view.settings.challengesEnabled) {
        result.push(...challengeReminders(view.items.every((i) => i.completed), now));
      }
    }
    return result;
  }
}

export interface ReminderStatus extends ReminderSettings {
  supported: boolean;
  permitted: boolean;
}

export class GetReminderStatus {
  constructor(private readonly deps: Pick<RefreshRemindersDeps, 'reminders' | 'reminderSettings'>) {}

  async execute(): Promise<ReminderStatus> {
    const { reminders, reminderSettings } = this.deps;
    const settings = (await reminderSettings.load()) ?? DEFAULT_REMINDER_SETTINGS;
    return { ...settings, supported: reminders.supported, permitted: reminders.supported && (await reminders.permitted()) };
  }
}

export class SetReminderSettings {
  constructor(
    private readonly deps: Pick<RefreshRemindersDeps, 'reminders' | 'reminderSettings'> & { refresh: RefreshReminders },
  ) {}

  /** Ligar um aviso é a hora de pedir a permissão do sistema. */
  async execute(patch: Partial<ReminderSettings>): Promise<void> {
    const { reminders, reminderSettings, refresh } = this.deps;
    const current = (await reminderSettings.load()) ?? DEFAULT_REMINDER_SETTINGS;
    await reminderSettings.save({ ...current, ...patch });
    if (Object.values(patch).includes(true)) await reminders.requestPermission();
    await refresh.execute();
  }
}
