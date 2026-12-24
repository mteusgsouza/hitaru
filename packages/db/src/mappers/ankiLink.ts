import type { AnkiCardLink, AnkiNoteLink, AnkiSource, CardId, DeckId, NoteId } from '@hitaru/core';

export interface AnkiSourceRow {
  id: string;
  data: string;
}

export interface AnkiNoteRow {
  id: string;
  deck_id: string;
  data: string;
}

export interface AnkiCardRow extends AnkiNoteRow {
  card_id: string | null;
}

export const sourceToRow = ({ id, ...data }: AnkiSource): AnkiSourceRow => ({ id, data: JSON.stringify(data) });

export const sourceFromRow = (row: AnkiSourceRow): AnkiSource => ({
  id: row.id as DeckId,
  ...(JSON.parse(row.data) as Omit<AnkiSource, 'id'>),
});

export const noteLinkToRow = ({ id, deckId, note }: AnkiNoteLink): AnkiNoteRow => ({
  id,
  deck_id: deckId,
  data: JSON.stringify(note),
});

export const noteLinkFromRow = (row: AnkiNoteRow): AnkiNoteLink => ({
  id: row.id as NoteId,
  deckId: row.deck_id as DeckId,
  note: JSON.parse(row.data) as AnkiNoteLink['note'],
});

export const cardLinkToRow = ({ id, deckId, cardId, card, reviews }: AnkiCardLink): AnkiCardRow => ({
  id,
  deck_id: deckId,
  card_id: cardId,
  data: JSON.stringify({ card, reviews }),
});

export const cardLinkFromRow = (row: AnkiCardRow): AnkiCardLink => ({
  id: row.id,
  deckId: row.deck_id as DeckId,
  cardId: row.card_id as CardId | null,
  ...(JSON.parse(row.data) as Pick<AnkiCardLink, 'card' | 'reviews'>),
});
