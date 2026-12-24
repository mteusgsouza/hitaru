import type { CardId, DeckId, NoteId } from '../shared/ids';
import type { Card, CardTemplate } from './Card';
import type { Note } from './Note';

export interface CardRepository {
  findById(id: CardId): Promise<Card | null>;
  findByDeck(deckId: DeckId): Promise<Card[]>;
  /** Cards em revisão com vencimento até `now`, ordenados pelo vencimento. */
  findDue(deckIds: DeckId[], now: Date, limit: number, template?: CardTemplate): Promise<Card[]>;
  /** Cards nunca estudados, na ordem de criação. */
  findNew(deckIds: DeckId[], limit: number, template?: CardTemplate): Promise<Card[]>;
  saveMany(cards: Card[]): Promise<void>;
  deleteMany(ids: CardId[]): Promise<void>;
}

export interface NoteRepository {
  findById(id: NoteId): Promise<Note | null>;
  findByDeck(deckId: DeckId): Promise<Note[]>;
  /** Notas já no dispositivo, em qualquer deck, com um destes GUIDs. */
  findByGuids(guids: string[]): Promise<Note[]>;
  saveMany(notes: Note[]): Promise<void>;
  deleteMany(ids: NoteId[]): Promise<void>;
}
