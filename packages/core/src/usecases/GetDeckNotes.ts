import type { AnkiLinkRepository } from '../anki/links';
import type { NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import { notesFromAnki } from '../catalog/publishable';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { DeckId, NoteId, UserId } from '../shared/ids';
import { findOwnDeck } from './ownDeck';

export interface DeckNotes {
  deck: Deck;
  notes: Note[];
  /** Vieram de um arquivo do Anki: na exportação voltam como eram lá, sem as edições feitas aqui. */
  fromAnki: ReadonlySet<NoteId>;
}

/** O conteúdo de um deck do usuário, para editar. */
export class GetDeckNotes {
  constructor(private readonly deps: { decks: DeckRepository; notes: NoteRepository; anki: AnkiLinkRepository }) {}

  async execute(deckId: DeckId, userId: UserId): Promise<DeckNotes> {
    const deck = await findOwnDeck(this.deps.decks, deckId, userId);
    return {
      deck,
      notes: await this.deps.notes.findByDeck(deckId),
      fromAnki: await notesFromAnki(this.deps.anki, deckId),
    };
  }
}
