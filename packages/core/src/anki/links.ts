import type { CardId, DeckId, NoteId } from '../shared/ids';
import type { AnkiCard, AnkiDeck, AnkiNote, AnkiNoteType, AnkiReview } from './AnkiPackage';

/** Tipos de nota e subdecks de onde o deck veio. */
export interface AnkiSource {
  id: DeckId;
  decks: AnkiDeck[];
  noteTypes: AnkiNoteType[];
}

/** A nota como estava no Anki: volta com o HTML e os campos originais. */
export interface AnkiNoteLink {
  id: NoteId;
  deckId: DeckId;
  note: AnkiNote;
}

/** O card como estava no Anki na última troca, com o histórico que os dois lados já conhecem. */
export interface AnkiCardLink {
  /** `nota:ord`. */
  id: string;
  deckId: DeckId;
  /** null = sem modo equivalente no app; fica guardado e volta na exportação. */
  cardId: CardId | null;
  card: AnkiCard;
  reviews: AnkiReview[];
}

export const cardLinkId = (noteId: NoteId, ord: number) => `${noteId}:${ord}`;

/** O que liga os decks do app aos do Anki. */
export interface AnkiLinkRepository {
  findSource(deckId: DeckId): Promise<AnkiSource | null>;
  findNotes(deckId: DeckId): Promise<AnkiNoteLink[]>;
  findCards(deckId: DeckId): Promise<AnkiCardLink[]>;
  saveSource(source: AnkiSource): Promise<void>;
  saveNotes(links: AnkiNoteLink[]): Promise<void>;
  saveCards(links: AnkiCardLink[]): Promise<void>;
}
