import type { CardTemplate } from '../cards/Card';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { DeckRepository } from '../decks/DeckRepository';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import type { Clock } from '../shared/clock';
import { DomainError, NotFoundError } from '../shared/errors';
import type { CardId, DeckId, IdGenerator } from '../shared/ids';
import { buildCards } from './buildCards';

export interface AddStudyModeDeps {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  handwriting: HandwritingLibrary;
  ids: IdGenerator;
  clock: Clock;
}

/** Liga mais um modo num deck do dispositivo, sem mexer no progresso dos outros. */
export class AddStudyMode {
  constructor(private readonly deps: AddStudyModeDeps) {}

  async execute(deckId: DeckId, template: CardTemplate): Promise<void> {
    const { decks, notes, cards, handwriting, ids, clock } = this.deps;
    if (!(await decks.findById(deckId))) throw new NotFoundError('Deck', deckId);

    const existing = (await cards.findByDeck(deckId)).filter((c) => c.template === template);
    const covered = new Set(existing.map((c) => c.noteId));
    const missing = (await notes.findByDeck(deckId)).filter((n) => !covered.has(n.id));
    const added = buildCards(missing, [template], handwriting, clock.now(), () => ids.next() as CardId);
    if (added.length === 0 && existing.length === 0) {
      throw new DomainError('mode_unsupported', 'Este deck não tem itens para esse modo.');
    }
    await cards.saveMany(added);
  }
}
