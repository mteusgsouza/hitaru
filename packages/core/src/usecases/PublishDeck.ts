import type { AnkiLinkRepository } from '../anki/links';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { CatalogGateway } from '../catalog/CatalogGateway';
import { MAX_PUBLISHED_NOTES, normalizeAuthorName, publishableNotes } from '../catalog/publishable';
import { canEdit, canPublish, type Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import { templatesOf } from '../progress/DeckOverview';
import type { Clock } from '../shared/clock';
import { DomainError, ForbiddenError, NotFoundError } from '../shared/errors';
import type { DeckId, UserId } from '../shared/ids';

export interface PublishDeckDeps {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  anki: AnkiLinkRepository;
  catalog: CatalogGateway;
  clock: Clock;
}

export interface PublishDeckInput {
  deckId: DeckId;
  userId: UserId;
  /** Aparece no catálogo, para todos. */
  authorName: string;
  /** Sem eles, valem os do deck. */
  title?: string;
  description?: string;
}

export async function findPublishable(decks: DeckRepository, deckId: DeckId, userId: UserId): Promise<Deck> {
  const deck = await decks.findById(deckId);
  if (!deck) throw new NotFoundError('Deck', deckId);
  if (!canEdit(deck, userId)) throw new ForbiddenError('Só o dono pode publicar este deck.');
  if (!canPublish(deck)) throw new ForbiddenError('Decks importados do Anki não podem ser publicados.');
  return deck;
}

/** Compartilha um deck do usuário com a comunidade (nova versão a cada publicação). */
export class PublishDeck {
  constructor(private readonly deps: PublishDeckDeps) {}

  async execute({ deckId, userId, authorName, ...info }: PublishDeckInput): Promise<Deck> {
    const { decks, cards, catalog, clock } = this.deps;
    const deck = await findPublishable(decks, deckId, userId);
    const author = normalizeAuthorName(authorName);
    const title = (info.title ?? deck.title).trim();
    if (!title) throw new DomainError('missing_title', 'Dê um título ao deck.');

    const { notes } = await publishableNotes(this.deps, deckId);
    if (notes.length === 0) throw new DomainError('nothing_to_publish', 'Este deck não tem cards que possam ser publicados.');
    if (notes.length > MAX_PUBLISHED_NOTES) {
      throw new DomainError('too_many_notes', `Dá para publicar decks de até ${MAX_PUBLISHED_NOTES} cards.`);
    }

    const description = (info.description ?? deck.description).trim();
    const published: Deck = { ...deck, title, description, visibility: 'public', updatedAt: clock.now() };
    const templates = templatesOf(await cards.findByDeck(deckId));
    const version = await catalog.publish({ deck: published, notes, templates }, author);
    const saved = { ...published, version };
    await decks.save(saved);
    return saved;
  }
}

/** Tira o deck do catálogo. Ele continua com o usuário e com quem já o adicionou. */
export class UnpublishDeck {
  constructor(private readonly deps: Pick<PublishDeckDeps, 'decks' | 'catalog' | 'clock'>) {}

  async execute(deckId: DeckId, userId: UserId): Promise<Deck> {
    const deck = await findPublishable(this.deps.decks, deckId, userId);
    await this.deps.catalog.unpublish(deckId);
    const saved: Deck = { ...deck, visibility: 'private', updatedAt: this.deps.clock.now() };
    await this.deps.decks.save(saved);
    return saved;
  }
}
