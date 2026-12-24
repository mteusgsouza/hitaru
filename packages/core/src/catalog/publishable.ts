import type { AnkiLinkRepository } from '../anki/links';
import { isHitaruNoteType } from '../anki/hitaruNoteType';
import type { NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import { DomainError } from '../shared/errors';
import type { DeckId, NoteId } from '../shared/ids';

/** Marca as notas feitas de frases do diário. As cópias do deck a mantêm. */
export const IMMERSION_TAG = 'imersão';

export const MAX_AUTHOR_NAME = 40;
/** O mesmo limite do servidor. */
export const MAX_PUBLISHED_NOTES = 5000;

export interface PublishableSource {
  notes: NoteRepository;
  anki: AnkiLinkRepository;
}

export interface PublishableNotes {
  notes: Note[];
  /** Quantas ficam só com o usuário. */
  kept: number;
}

/** Notas que entraram por um arquivo do Anki, e não as que só passaram por ele. */
export async function notesFromAnki(anki: AnkiLinkRepository, deckId: DeckId): Promise<Set<NoteId>> {
  const [source, links] = [await anki.findSource(deckId), await anki.findNotes(deckId)];
  const ours = new Set(source?.noteTypes.filter(isHitaruNoteType).map((t) => t.id));
  return new Set(links.filter((l) => !ours.has(l.note.noteTypeId)).map((l) => l.id));
}

/** Frases de obras e conteúdo trazido do Anki podem ser de terceiros: nunca saem do deck privado. */
export async function publishableNotes({ notes, anki }: PublishableSource, deckId: DeckId): Promise<PublishableNotes> {
  const all = await notes.findByDeck(deckId);
  const foreign = await notesFromAnki(anki, deckId);
  const allowed = all.filter((n) => !n.tags.includes(IMMERSION_TAG) && !foreign.has(n.id));
  return { notes: allowed, kept: all.length - allowed.length };
}

export function normalizeAuthorName(name: string): string {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (clean.length < 2 || clean.length > MAX_AUTHOR_NAME) {
    throw new DomainError('invalid_author', `O nome de autor precisa ter de 2 a ${MAX_AUTHOR_NAME} caracteres.`);
  }
  if (clean.includes('@')) throw new DomainError('invalid_author', 'Use um nome, não um e-mail: ele aparece para todos.');
  return clean;
}
