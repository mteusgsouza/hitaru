import type { DeckId } from '../shared/ids';
import type { Deck } from './Deck';

/** Persistência local dos decks (SQLite no app, memória nos testes). */
export interface DeckRepository {
  findById(id: DeckId): Promise<Deck | null>;
  findAll(): Promise<Deck[]>;
  save(deck: Deck): Promise<void>;
  delete(id: DeckId): Promise<void>;
}
