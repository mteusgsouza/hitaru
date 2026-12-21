import type { Card } from '../cards/Card';
import { isDue, isNew } from '../cards/Card';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { ReviewLog, ReviewLogRepository } from '../review/ReviewLog';
import type { CardId, DeckId } from '../shared/ids';
import type { TrainingPlanRepository } from '../training/ReminderScheduler';
import type { TrainingPlan } from '../training/TrainingPlan';

/** Mapa genérico por id: base comum de todos os repositórios em memória. */
class Store<T extends { id: string }> {
  readonly items = new Map<string, T>();
  get = async (id: string) => this.items.get(id) ?? null;
  all = async () => [...this.items.values()];
  put = async (item: T) => void this.items.set(item.id, item);
  putMany = async (items: T[]) => items.forEach((i) => this.items.set(i.id, i));
  remove = async (id: string) => void this.items.delete(id);
  where = (fn: (item: T) => boolean) => [...this.items.values()].filter(fn);
}

export class InMemoryDeckRepository extends Store<Deck> implements DeckRepository {
  findById = (id: DeckId) => this.get(id);
  findAll = () => this.all();
  save = (deck: Deck) => this.put(deck);
  delete = (id: DeckId) => this.remove(id);
}

export class InMemoryNoteRepository extends Store<Note> implements NoteRepository {
  findByDeck = async (deckId: DeckId) => this.where((n) => n.deckId === deckId);
  saveMany = (notes: Note[]) => this.putMany(notes);
}

export class InMemoryCardRepository extends Store<Card> implements CardRepository {
  findById = (id: CardId) => this.get(id);
  findByDeck = async (deckId: DeckId) => this.where((c) => c.deckId === deckId);
  saveMany = (cards: Card[]) => this.putMany(cards);

  findDue = async (deckIds: DeckId[], now: Date, limit: number) =>
    this.where((c) => deckIds.includes(c.deckId) && isDue(c, now))
      .sort((a, b) => a.srs.due.getTime() - b.srs.due.getTime())
      .slice(0, limit);

  findNew = async (deckIds: DeckId[], limit: number) =>
    this.where((c) => deckIds.includes(c.deckId) && isNew(c) && !c.suspended).slice(0, limit);
}

export class InMemoryReviewLogRepository implements ReviewLogRepository {
  readonly logs: ReviewLog[] = [];
  append = async (log: ReviewLog) => void this.logs.push(log);
  countNewIntroduced = async (deckIds: DeckId[], since: Date) =>
    this.logs.filter(
      (l) => deckIds.includes(l.deckId) && l.phaseBefore === 'new' && l.reviewedAt >= since,
    ).length;
}

export class InMemoryTrainingPlanRepository extends Store<TrainingPlan> implements TrainingPlanRepository {
  findAll = () => this.all();
  save = (plan: TrainingPlan) => this.put(plan);
}
