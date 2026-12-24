import { DomainError } from '../shared/errors';
import type { DeckId, NoteId, UserId } from '../shared/ids';
import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';
import { findOwnDeck } from './ownDeck';

/**
 * Apaga notas com seus cards e vínculos. As respostas já dadas ficam: a sequência de dias e a
 * evolução contam o que foi estudado, não o que ainda existe.
 */
export async function removeNotes(tx: TransactionalRepositories, deckId: DeckId, noteIds: NoteId[]): Promise<void> {
  const gone = new Set<NoteId>(noteIds);
  const cards = (await tx.cards.findByDeck(deckId)).filter((c) => gone.has(c.noteId));
  await tx.cards.deleteMany(cards.map((c) => c.id));
  await tx.notes.deleteMany(noteIds);
  await tx.anki.deleteNotes(deckId, noteIds);
  // A frase do diário volta a poder virar card.
  const phrases = (await tx.phrases.findAll()).filter((p) => p.noteId && gone.has(p.noteId));
  await tx.phrases.saveMany(phrases.map((p) => ({ ...p, noteId: null })));
}

/** Apaga um deck do usuário, com os cards e o agendamento deles. */
export class DeleteDeck {
  constructor(private readonly deps: { unitOfWork: UnitOfWork }) {}

  execute(deckId: DeckId, userId: UserId): Promise<void> {
    return this.deps.unitOfWork.run(async (tx) => {
      const deck = await findOwnDeck(tx.decks, deckId, userId);
      if (deck.visibility === 'public') {
        throw new DomainError('deck_published', 'Retire o deck do Explorar antes de apagar.');
      }
      const notes = await tx.notes.findByDeck(deckId);
      await removeNotes(tx, deckId, notes.map((n) => n.id));
      await tx.anki.deleteSource(deckId);
      await tx.decks.delete(deckId);
    });
  }
}
