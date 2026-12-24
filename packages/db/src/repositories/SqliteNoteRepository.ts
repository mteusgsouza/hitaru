import type { DeckId, Note, NoteRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { noteFromRow, noteToRow, type NoteRow } from '../mappers/note';
import { inList, listParam, upsert } from '../sql';

export class SqliteNoteRepository implements NoteRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findByDeck(deckId: DeckId): Promise<Note[]> {
    const rows = await this.db.all<NoteRow>('SELECT * FROM notes WHERE deck_id = ? ORDER BY rowid', [deckId]);
    return rows.map(noteFromRow);
  }

  async findByGuids(guids: string[]): Promise<Note[]> {
    const rows = await this.db.all<NoteRow>(`SELECT * FROM notes WHERE ${inList('guid')} ORDER BY rowid`, [listParam(guids)]);
    return rows.map(noteFromRow);
  }

  saveMany = (notes: Note[]) => upsert(this.db, 'notes', notes.map(noteToRow));
}
