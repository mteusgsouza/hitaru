import type { CardId, DeckId } from '../shared/ids';
import type { Card } from './Card';
import type { Note } from './Note';

export interface CardRepository {
  findById(id: CardId): Promise<Card | null>;
  findByDeck(deckId: DeckId): Promise<Card[]>;
  /** Cards em revisão com vencimento até `now`, ordenados pelo vencimento. */
  findDue(deckIds: DeckId[], now: Date, limit: number): Promise<Card[]>;
  /** Cards nunca estudados, na ordem de criação. */
  findNew(deckIds: DeckId[], limit: number): Promise<Card[]>;
  saveMany(cards: Card[]): Promise<void>;
}

export interface NoteRepository {
  findByDeck(deckId: DeckId): Promise<Note[]>;
  saveMany(notes: Note[]): Promise<void>;
}
