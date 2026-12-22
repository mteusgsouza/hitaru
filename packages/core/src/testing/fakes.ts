import type { CatalogDeckSummary, CatalogGateway, CatalogQuery, DeckPackage } from '../catalog/CatalogGateway';
import type { Deck } from '../decks/Deck';
import type { Rating } from '../review/Rating';
import type { SrsScheduler } from '../review/SrsScheduler';
import type { SrsState } from '../review/SrsState';
import type { Clock } from '../shared/clock';
import { NotFoundError } from '../shared/errors';
import type { DeckId, IdGenerator, TrainingPlanId } from '../shared/ids';
import type { Reminder, ReminderScheduler } from '../training/ReminderScheduler';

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

function matchesQuery(deck: Deck, { text, category, tag, officialOnly }: CatalogQuery): boolean {
  const haystack = [deck.title, deck.description, ...deck.tags].join(' ').toLowerCase();
  return (
    haystack.includes(text?.trim().toLowerCase() ?? '') &&
    (!category || deck.category === category) &&
    (!tag || deck.tags.includes(tag)) &&
    (!officialOnly || deck.origin.kind === 'official')
  );
}

export class FakeCatalog implements CatalogGateway {
  readonly published: DeckPackage[] = [];
  constructor(private readonly packages: DeckPackage[] = []) {}

  search = async (query: CatalogQuery = {}): Promise<CatalogDeckSummary[]> =>
    this.packages.filter((p) => matchesQuery(p.deck, query)).map(({ deck, notes }) => ({
      id: deck.id,
      title: deck.title,
      description: deck.description,
      category: deck.category,
      official: deck.origin.kind === 'official',
      authorName: null,
      cardCount: notes.length,
      version: deck.version,
    }));

  download = async (id: DeckId) => {
    const pkg = this.packages.find((p) => p.deck.id === id);
    if (!pkg) throw new NotFoundError('Deck do catálogo', id);
    return { deck: { ...pkg.deck }, notes: pkg.notes.map((n) => ({ ...n })), templates: [...pkg.templates] };
  };

  publish = async (pkg: DeckPackage) => void this.published.push(pkg);
}

export class FakeReminderScheduler implements ReminderScheduler {
  readonly scheduled: Reminder[] = [];
  schedule = async (reminders: Reminder[]) => void this.scheduled.push(...reminders);
  cancelForPlan = async (planId: TrainingPlanId) => {
    const keep = this.scheduled.filter((r) => r.planId !== planId);
    this.scheduled.splice(0, this.scheduled.length, ...keep);
  };
}
