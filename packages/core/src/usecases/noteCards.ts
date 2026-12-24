import type { Card, CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import { supportsMode } from '../exercises/studyModes';
import { buildCards } from './buildCards';

export interface NoteChange {
  before: Note;
  note: Note;
  /** Os cards que a nota já tem. */
  own: Card[];
  /** Os modos que ela deve ter. */
  templates: CardTemplate[];
}

/**
 * Os cards que faltam para a nota e os que mudam. Um modo que o novo conteúdo não aceita fica
 * suspenso, em vez de apagado: o progresso volta se o conteúdo voltar a servir.
 */
export function cardChanges({ before, note, own, templates }: NoteChange, handwriting: HandwritingLibrary, now: Date): Card[] {
  const toggled = own.flatMap((card): Card[] => {
    const [had, has] = [before, note].map((n) => supportsMode(n, card.template, handwriting));
    return had === has ? [] : [{ ...card, suspended: !has }];
  });
  const covered = new Set(own.map((c) => c.template));
  return [...toggled, ...buildCards([note], templates.filter((t) => !covered.has(t)), handwriting, now)];
}
