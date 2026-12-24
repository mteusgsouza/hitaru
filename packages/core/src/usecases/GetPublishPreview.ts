import type { AnkiLinkRepository } from '../anki/links';
import type { NoteRepository } from '../cards/CardRepository';
import type { CatalogGateway } from '../catalog/CatalogGateway';
import { publishableNotes } from '../catalog/publishable';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { DeckId, UserId } from '../shared/ids';
import { findPublishable } from './PublishDeck';
import type { Cloud } from './SyncProgress';

export interface PublishPreview {
  deck: Deck;
  signedIn: boolean;
  /** Itens que vão para o catálogo. */
  count: number;
  /** Itens que ficam só com o usuário: frases do diário e conteúdo do Anki. */
  kept: number;
  authorName: string | null;
}

/** O que será publicado, antes de confirmar. */
export class GetPublishPreview {
  constructor(
    private readonly deps: {
      decks: DeckRepository;
      notes: NoteRepository;
      anki: AnkiLinkRepository;
      catalog: CatalogGateway;
      cloud: Cloud | null;
    },
  ) {}

  async execute(deckId: DeckId, userId: UserId): Promise<PublishPreview> {
    const deck = await findPublishable(this.deps.decks, deckId, userId);
    const { notes, kept } = await publishableNotes(this.deps, deckId);
    const signedIn = Boolean(await this.deps.cloud?.auth.current());
    const authorName = signedIn ? await this.deps.catalog.authorName() : null;
    return { deck, signedIn, count: notes.length, kept, authorName };
  }
}
