import type { CardId, DeckId, NoteId } from '../shared/ids';
import type { SrsState } from '../review/SrsState';

/** Cada modo de estudo é um card separado, com agendamento próprio. */
export const CARD_TEMPLATES = ['recognition', 'recall', 'writing', 'speaking', 'building'] as const;
export type CardTemplate = (typeof CARD_TEMPLATES)[number];

export interface Card {
  id: CardId;
  noteId: NoteId;
  deckId: DeckId;
  template: CardTemplate;
  srs: SrsState;
  suspended: boolean;
}

export function isNew(card: Card): boolean {
  return card.srs.phase === 'new';
}

export function isDue(card: Card, now: Date): boolean {
  return !card.suspended && !isNew(card) && card.srs.due.getTime() <= now.getTime();
}
