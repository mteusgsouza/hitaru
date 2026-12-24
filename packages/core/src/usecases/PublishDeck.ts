import type { CatalogGateway } from '../catalog/CatalogGateway';
import type { CardTemplate } from '../cards/Card';
import type { NoteRepository } from '../cards/CardRepository';
import { canEdit, canPublish, type Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { Clock } from '../shared/clock';
import { ForbiddenError, NotFoundError } from '../shared/errors';
import type { DeckId, UserId } from '../shared/ids';

export interface PublishDeckDeps {
  decks: DeckRepository;
  notes: NoteRepository;
  catalog: CatalogGateway;
  clock: Clock;
}

export interface PublishDeckInput {
  deckId: DeckId;
  userId: UserId;
  templates: CardTemplate[];
}

/** Compartilha um deck do usuário com a comunidade (nova versão a cada publicação). */
export class PublishDeck {
  constructor(private readonly deps: PublishDeckDeps) {}

  async execute({ deckId, userId, templates }: PublishDeckInput): Promise<Deck> {
    const deck = await this.deps.decks.findById(deckId);
    if (!deck) throw new NotFoundError('Deck', deckId);
    if (!canEdit(deck, userId)) throw new ForbiddenError('Só o dono pode publicar este deck.');
    if (!canPublish(deck)) throw new ForbiddenError('Decks importados do Anki não podem ser publicados.');

    const published: Deck = {
      ...deck,
      visibility: 'public',
      version: deck.visibility === 'public' ? deck.version + 1 : deck.version,
      updatedAt: this.deps.clock.now(),
    };
    const notes = await this.deps.notes.findByDeck(deckId);

    await this.deps.catalog.publish({ deck: published, notes, templates });
    await this.deps.decks.save(published);
    return published;
  }
}
