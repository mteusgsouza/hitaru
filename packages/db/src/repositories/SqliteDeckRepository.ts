import type { Deck, DeckId, DeckRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { deckFromRow, deckToRow, type DeckRow } from '../mappers/deck';
import { upsert } from '../sql';

export class SqliteDeckRepository implements DeckRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findById(id: DeckId): Promise<Deck | null> {
    const [row] = await this.db.all<DeckRow>('SELECT * FROM decks WHERE id = ?', [id]);
    return row ? deckFromRow(row) : null;
  }

  async findAll(): Promise<Deck[]> {
    const rows = await this.db.all<DeckRow>('SELECT * FROM decks ORDER BY rowid');
    return rows.map(deckFromRow);
  }

  save = (deck: Deck) => upsert(this.db, 'decks', [deckToRow(deck)]);

  delete = (id: DeckId) => this.db.run('DELETE FROM decks WHERE id = ?', [id]);
}
