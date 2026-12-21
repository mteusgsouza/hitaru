import type { Card, CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { CardId } from '../shared/ids';
import { newSrsState } from '../review/SrsState';

/** Gera um card novo para cada combinação nota × modo de estudo. */
export function buildCards(
  notes: Note[],
  templates: CardTemplate[],
  now: Date,
  nextId: () => CardId,
): Card[] {
  return notes.flatMap((note) =>
    templates.map((template) => ({
      id: nextId(),
      noteId: note.id,
      deckId: note.deckId,
      template,
      srs: newSrsState(now),
      suspended: false,
    })),
  );
}
