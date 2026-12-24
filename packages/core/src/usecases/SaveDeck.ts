import type { Deck, DeckCategory } from '../decks/Deck';
import { createOriginalDeck } from '../decks/deckFactory';
import type { DeckRepository } from '../decks/DeckRepository';
import type { Clock } from '../shared/clock';
import { DomainError } from '../shared/errors';
import type { DeckId, IdGenerator, UserId } from '../shared/ids';
import { findOwnDeck } from './ownDeck';

export interface SaveDeckInput {
  /** Informado ao editar um deck existente. */
  id?: DeckId;
  userId: UserId;
  title: string;
  description?: string;
  category?: DeckCategory;
}

/** Cria um deck vazio ou muda os dados de um deck do usuário. */
export class SaveDeck {
  constructor(private readonly deps: { decks: DeckRepository; ids: IdGenerator; clock: Clock }) {}

  async execute({ id, userId, ...input }: SaveDeckInput): Promise<Deck> {
    const title = input.title.trim();
    if (!title) throw new DomainError('missing_title', 'Dê um título ao deck.');
    const now = this.deps.clock.now();
    const base = id
      ? await findOwnDeck(this.deps.decks, id, userId)
      : createOriginalDeck({ id: this.deps.ids.next() as DeckId, ownerId: userId, title, now });
    const { description = base.description, category = base.category } = input;
    const deck: Deck = { ...base, title, description: description.trim(), category, updatedAt: now };
    await this.deps.decks.save(deck);
    return deck;
  }
}
