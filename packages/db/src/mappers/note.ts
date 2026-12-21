import type { DeckId, Note, NoteId } from '@hitaru/core';

export interface NoteRow {
  id: string;
  deck_id: string;
  guid: string;
  expression: string;
  reading: string;
  meaning: string;
  extra: string;
  tags: string;
  source_note_id: string | null;
}

export function noteToRow(note: Note): NoteRow {
  const { expression, reading, meaning, extra } = note.fields;
  return {
    id: note.id,
    deck_id: note.deckId,
    guid: note.guid,
    expression,
    reading,
    meaning,
    extra: JSON.stringify(extra),
    tags: JSON.stringify(note.tags),
    source_note_id: note.sourceNoteId ?? null,
  };
}

export function noteFromRow(row: NoteRow): Note {
  return {
    id: row.id as NoteId,
    deckId: row.deck_id as DeckId,
    guid: row.guid,
    fields: {
      expression: row.expression,
      reading: row.reading,
      meaning: row.meaning,
      extra: JSON.parse(row.extra) as Record<string, string>,
    },
    tags: JSON.parse(row.tags) as string[],
    ...(row.source_note_id ? { sourceNoteId: row.source_note_id as NoteId } : {}),
  };
}
