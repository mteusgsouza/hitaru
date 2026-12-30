import type { Card, CardTemplate } from '../cards/Card';
import { isDue, isNew } from '../cards/Card';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { ReviewLog, ReviewLogRepository } from '../review/ReviewLog';
import type { CardId, DeckId, NoteId, TrainingPlanId } from '../shared/ids';
import type { TrainingPlanRepository } from '../training/ReminderScheduler';
import type { TrainingPlan } from '../training/TrainingPlan';
import { Store } from './Store';

const matches = (card: { deckId: DeckId; template: CardTemplate }, deckIds: DeckId[], template?: CardTemplate) =>
  deckIds.includes(card.deckId) && (!template || card.template === template);

export class InMemoryDeckRepository extends Store<Deck> implements DeckRepository {
  findById = (id: DeckId) => this.get(id);
  findAll = () => this.all();
  save = (deck: Deck) => this.put(deck);
  delete = (id: DeckId) => this.remove(id);
}

export class InMemoryNoteRepository extends Store<Note> implements NoteRepository {
  findById = (id: NoteId) => this.get(id);
  findByDeck = async (deckId: DeckId) => this.where((n) => n.deckId === deckId);
  findByGuids = async (guids: string[]) => {
    const wanted = new Set(guids);
    return this.where((n) => wanted.has(n.guid));
  };
  saveMany = (notes: Note[]) => this.putMany(notes);
  deleteMany = (ids: NoteId[]) => this.removeMany(ids);
}

export class InMemoryCardRepository extends Store<Card> implements CardRepository {
  findById = (id: CardId) => this.get(id);
  findByDeck = async (deckId: DeckId) => this.where((c) => c.deckId === deckId);
  saveMany = (cards: Card[]) => this.putMany(cards);
  deleteMany = (ids: CardId[]) => this.removeMany(ids);

  findDue = async (deckIds: DeckId[], now: Date, limit: number, template?: CardTemplate) =>
    this.where((c) => matches(c, deckIds, template) && isDue(c, now))
      .sort((a, b) => a.srs.due.getTime() - b.srs.due.getTime())
      .slice(0, limit);

  findNew = async (deckIds: DeckId[], limit: number, template?: CardTemplate) =>
    this.where((c) => matches(c, deckIds, template) && isNew(c) && !c.suspended).slice(0, limit);
}

export class InMemoryReviewLogRepository implements ReviewLogRepository {
  readonly logs: ReviewLog[] = [];
  append = async (log: ReviewLog) => void this.logs.push(log);
  appendMany = async (logs: ReviewLog[]) => logs.forEach((log) => this.logs.push(log));
  findByDeck = async (deckId: DeckId) => this.logs.filter((l) => l.deckId === deckId);
  listSince = async (since: Date, until?: Date) =>
    this.logs.filter((l) => l.reviewedAt >= since && (!until || l.reviewedAt < until));
  findByCards = async (cardIds: CardId[]) => this.logs.filter((l) => cardIds.includes(l.cardId));
  studyMoments = async () => this.logs.map(({ template, reviewedAt }) => ({ template, at: reviewedAt }));
  countNewIntroduced = async (deckIds: DeckId[], since: Date, template?: CardTemplate) =>
    this.logs.filter(
      (l) => matches(l, deckIds, template) && l.phaseBefore === 'new' && l.reviewedAt >= since,
    ).length;
}

export class InMemoryTrainingPlanRepository extends Store<TrainingPlan> implements TrainingPlanRepository {
  findAll = () => this.all();
  save = (plan: TrainingPlan) => this.put(plan);
  delete = (id: TrainingPlanId) => this.remove(id);
}
