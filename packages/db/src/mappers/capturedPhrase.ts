import type { CapturedPhrase, CapturedPhraseId, ImmersionEntryId, NoteId } from '@hitaru/core';

export interface CapturedPhraseRow {
  id: string;
  entry_id: string;
  text: string;
  reading: string;
  meaning: string;
  timestamp: string | null;
  note_id: string | null;
  created_at: number;
}

export function phraseToRow(phrase: CapturedPhrase): CapturedPhraseRow {
  return {
    id: phrase.id,
    entry_id: phrase.entryId,
    text: phrase.text,
    reading: phrase.reading,
    meaning: phrase.meaning,
    timestamp: phrase.timestamp,
    note_id: phrase.noteId,
    created_at: phrase.createdAt.getTime(),
  };
}

export function phraseFromRow(row: CapturedPhraseRow): CapturedPhrase {
  return {
    id: row.id as CapturedPhraseId,
    entryId: row.entry_id as ImmersionEntryId,
    text: row.text,
    reading: row.reading,
    meaning: row.meaning,
    timestamp: row.timestamp,
    noteId: row.note_id as NoteId | null,
    createdAt: new Date(row.created_at),
  };
}
