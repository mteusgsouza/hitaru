import type { ImmersionEntry } from '../immersion/ImmersionEntry';
import type { ImmersionRepository, ImmersionSettingsRepository, PhraseRepository } from '../immersion/repositories';
import { DEFAULT_IMMERSION_SETTINGS } from '../immersion/settings';
import type { Clock } from '../shared/clock';
import { weekOf } from '../shared/week';

export interface DayMinutes {
  date: Date;
  minutes: number;
}

export interface RecentEntry {
  entry: ImmersionEntry;
  phraseCount: number;
}

export interface WeeklyImmersion {
  days: DayMinutes[];
  totalMinutes: number;
  goalMinutes: number;
  /** Frases capturadas nesta semana. */
  phraseCount: number;
  /** Registros mais recentes, de qualquer semana. */
  recent: RecentEntry[];
}

export interface GetWeeklyImmersionDeps {
  immersion: ImmersionRepository;
  phrases: PhraseRepository;
  settings: ImmersionSettingsRepository;
  clock: Clock;
}

const RECENT_LIMIT = 20;

/** Tela do diário: minutos por dia contra a meta e os registros recentes. */
export class GetWeeklyImmersion {
  constructor(private readonly deps: GetWeeklyImmersionDeps) {}

  async execute(): Promise<WeeklyImmersion> {
    const week = weekOf(this.deps.clock.now());
    const [entries, phrases, settings] = await Promise.all([
      this.deps.immersion.findAll(),
      this.deps.phrases.findAll(),
      this.deps.settings.load(),
    ]);
    const minutesOn = (date: Date) =>
      entries
        .filter((e) => e.consumedAt.toDateString() === date.toDateString())
        .reduce((sum, e) => sum + e.minutes, 0);
    const days = week.map((date) => ({ date, minutes: minutesOn(date) }));
    const recent = [...entries]
      .sort((a, b) => b.consumedAt.getTime() - a.consumedAt.getTime())
      .slice(0, RECENT_LIMIT)
      .map((entry) => ({ entry, phraseCount: phrases.filter((p) => p.entryId === entry.id).length }));
    const monday = week[0] ?? this.deps.clock.now();
    return {
      days,
      totalMinutes: days.reduce((sum, d) => sum + d.minutes, 0),
      goalMinutes: (settings ?? DEFAULT_IMMERSION_SETTINGS).weeklyGoalMinutes,
      phraseCount: phrases.filter((p) => p.createdAt >= monday).length,
      recent,
    };
  }
}
