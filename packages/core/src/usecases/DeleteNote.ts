import type { Clock } from '../shared/clock';
import { NotFoundError } from '../shared/errors';
import type { NoteId, UserId } from '../shared/ids';
import type { UnitOfWork } from '../shared/UnitOfWork';
import { removeNotes } from './DeleteDeck';
import { findOwnDeck } from './ownDeck';

/** Apaga um item de um deck do usuário, em todos os modos. */
export class DeleteNote {
  constructor(private readonly deps: { unitOfWork: UnitOfWork; clock: Clock }) {}

  execute(noteId: NoteId, userId: UserId): Promise<void> {
    return this.deps.unitOfWork.run(async (tx) => {
      const note = await tx.notes.findById(noteId);
      if (!note) throw new NotFoundError('Card', noteId);
      const deck = await findOwnDeck(tx.decks, note.deckId, userId);
      await removeNotes(tx, deck.id, [noteId]);
      await tx.decks.save({ ...deck, updatedAt: this.deps.clock.now() });
    });
  }
}
