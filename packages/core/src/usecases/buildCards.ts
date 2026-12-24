import { cardIdOf, type Card, type CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import { supportsMode } from '../exercises/studyModes';
import { newSrsState } from '../review/SrsState';

/** Gera um card novo para cada combinação nota × modo de estudo que ela aceita. */
export function buildCards(
  notes: Note[],
  templates: CardTemplate[],
  handwriting: HandwritingLibrary,
  now: Date,
): Card[] {
  return notes.flatMap((note) =>
    templates.filter((template) => supportsMode(note, template, handwriting)).map((template) => ({
      id: cardIdOf(note.id, template),
      noteId: note.id,
      deckId: note.deckId,
      template,
      srs: newSrsState(now),
      suspended: false,
    })),
  );
}
