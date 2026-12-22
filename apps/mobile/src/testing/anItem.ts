import { newSrsState, type CardId, type CardTemplate, type DeckId, type NoteFields, type StudyItem } from '@hitaru/core';
import { aNote } from '@hitaru/core/testing';

/** Um card novo, pronto para uma tela de exercício. */
export function anItem(template: CardTemplate, fields: Partial<NoteFields>): StudyItem {
  const deckId = 'deck-n5' as DeckId;
  const note = aNote(deckId, 1);
  return {
    card: { id: 'c1' as CardId, noteId: note.id, deckId, template, srs: newSrsState(new Date(2026, 11, 20)), suspended: false },
    note: { ...note, fields: { ...note.fields, ...fields } },
    deckTitle: 'Deck',
  };
}
