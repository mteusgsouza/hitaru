import type { Deck, NewCardScope } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { Clock } from '../shared/clock';
import { NotFoundError } from '../shared/errors';
import type { DeckId } from '../shared/ids';

/**
 * Preferência de estudo do usuário: o limite diário de novos vale por modo ou para o deck.
 * Não altera o conteúdo, então vale também para decks oficiais.
 */
export class SetNewCardScope {
  constructor(private readonly deps: { decks: DeckRepository; clock: Clock }) {}

  async execute(deckId: DeckId, newScope: NewCardScope): Promise<Deck> {
    const deck = await this.deps.decks.findById(deckId);
    if (!deck) throw new NotFoundError('Deck', deckId);

    const updated: Deck = { ...deck, limits: { ...deck.limits, newScope }, updatedAt: this.deps.clock.now() };
    await this.deps.decks.save(updated);
    return updated;
  }
}
