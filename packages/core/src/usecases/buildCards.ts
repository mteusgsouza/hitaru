import { cardIdOf, type Card, type CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import { supportsMode } from '../exercises/studyModes';
import { newSrsState } from '../review/SrsState';

/** Uma frase anotada no diário pode ganhar o significado depois: até lá, o card de Lembrar espera suspenso. */
const canWait = (template: CardTemplate) => template === 'recall';

/** Gera um card novo para cada combinação nota × modo de estudo que ela aceita. */
export function buildCards(
  notes: Note[],
  templates: CardTemplate[],
  handwriting: HandwritingLibrary,
  now: Date,
): Card[] {
  return notes.flatMap((note) =>
    templates.flatMap((template): Card[] => {
      const ready = supportsMode(note, template, handwriting);
      if (!ready && !canWait(template)) return [];
      const { id: noteId, deckId } = note;
      return [{ id: cardIdOf(noteId, template), noteId, deckId, template, srs: newSrsState(now), suspended: !ready }];
    }),
  );
}
