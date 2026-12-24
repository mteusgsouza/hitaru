import type { AnkiCardLink, AnkiLinkRepository, AnkiNoteLink, AnkiSource, DeckId } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import {
  cardLinkFromRow,
  cardLinkToRow,
  noteLinkFromRow,
  noteLinkToRow,
  sourceFromRow,
  sourceToRow,
  type AnkiCardRow,
  type AnkiNoteRow,
  type AnkiSourceRow,
} from '../mappers/ankiLink';
import { upsert } from '../sql';

export class SqliteAnkiLinkRepository implements AnkiLinkRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findSource(deckId: DeckId): Promise<AnkiSource | null> {
    const [row] = await this.db.all<AnkiSourceRow>('SELECT * FROM anki_sources WHERE id = ?', [deckId]);
    return row ? sourceFromRow(row) : null;
  }

  async findNotes(deckId: DeckId): Promise<AnkiNoteLink[]> {
    const rows = await this.db.all<AnkiNoteRow>('SELECT * FROM anki_notes WHERE deck_id = ? ORDER BY rowid', [deckId]);
    return rows.map(noteLinkFromRow);
  }

  async findCards(deckId: DeckId): Promise<AnkiCardLink[]> {
    const rows = await this.db.all<AnkiCardRow>('SELECT * FROM anki_cards WHERE deck_id = ? ORDER BY rowid', [deckId]);
    return rows.map(cardLinkFromRow);
  }

  saveSource = (source: AnkiSource) => upsert(this.db, 'anki_sources', [sourceToRow(source)]);
  saveNotes = (links: AnkiNoteLink[]) => upsert(this.db, 'anki_notes', links.map(noteLinkToRow));
  saveCards = (links: AnkiCardLink[]) => upsert(this.db, 'anki_cards', links.map(cardLinkToRow));
}
