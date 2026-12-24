import { BundledCatalog } from '../catalog/BundledCatalog';
import type { CatalogGateway, DeckPackage, DeckReport } from '../catalog/CatalogGateway';
import type { ReportDocument, ReportPrinter } from '../reports/ReportPrinter';
import type { Rating } from '../review/Rating';
import type { SrsScheduler } from '../review/SrsScheduler';
import type { SrsState } from '../review/SrsState';
import type { Clock } from '../shared/clock';
import type { DeckId, IdGenerator } from '../shared/ids';
import type { StudySettings, StudySettingsRepository } from '../review/studySettings';
import type { Reminder, ReminderScheduler, ReminderSettings, ReminderSettingsRepository } from '../training/ReminderScheduler';

export class FixedClock implements Clock {
  constructor(private current: Date) {}
  now = () => new Date(this.current);
  set(date: Date) {
    this.current = date;
  }
}

export class SequentialIds implements IdGenerator {
  private n = 0;
  constructor(private readonly prefix = 'id') {}
  next = () => `${this.prefix}-${++this.n}`;
}

const DAY = 86_400_000;
const INTERVAL_DAYS: Record<Rating, number> = { again: 0, hard: 1, good: 3, easy: 7 };

/** Agendador previsível para testes: intervalos fixos por botão. */
export class FakeScheduler implements SrsScheduler {
  next(state: SrsState, rating: Rating, now: Date): SrsState {
    return {
      ...state,
      phase: rating === 'again' ? 'relearning' : 'review',
      due: new Date(now.getTime() + INTERVAL_DAYS[rating] * DAY),
      reps: state.reps + 1,
      lapses: state.lapses + (rating === 'again' ? 1 : 0),
      lastReview: now,
    };
  }
  preview(state: SrsState, now: Date): Record<Rating, Date> {
    const at = (r: Rating) => this.next(state, r, now).due;
    return { again: at('again'), hard: at('hard'), good: at('good'), easy: at('easy') };
  }
}

/** O catálogo dos testes: lê pacotes prontos e anota o que foi publicado e denunciado. */
export class FakeCatalog extends BundledCatalog implements CatalogGateway {
  readonly published: DeckPackage[] = [];
  readonly withdrawn: DeckId[] = [];
  readonly reports: DeckReport[] = [];
  author: string | null = null;

  authorName = async () => this.author;

  publish = async (pkg: DeckPackage, authorName: string) => {
    this.author = authorName;
    this.published.push(pkg);
    return this.published.filter((p) => p.deck.id === pkg.deck.id).length;
  };

  unpublish = async (id: DeckId) => void this.withdrawn.push(id);

  report = async (report: DeckReport) => void this.reports.push(report);
}

export class FakeReminderScheduler implements ReminderScheduler {
  supported = true;
  allow = true;
  /** Quantas vezes a permissão foi pedida. */
  asked = 0;
  scheduled: Reminder[] = [];
  permitted = async () => this.asked > 0 && this.allow;
  requestPermission = async () => {
    this.asked++;
    return this.allow;
  };
  replaceAll = async (reminders: Reminder[]) => void (this.scheduled = reminders);
}

/** Guarda o que seria impresso. */
export class FakeReportPrinter implements ReportPrinter {
  readonly printed: ReportDocument[] = [];
  print = async (document: ReportDocument) => void this.printed.push(document);
}

export class InMemoryStudySettingsRepository implements StudySettingsRepository {
  settings: StudySettings | null = null;
  load = async () => this.settings;
  save = async (settings: StudySettings) => void (this.settings = settings);
}

export class InMemoryReminderSettingsRepository implements ReminderSettingsRepository {
  settings: ReminderSettings | null = null;
  load = async () => this.settings;
  save = async (settings: ReminderSettings) => void (this.settings = settings);
}
