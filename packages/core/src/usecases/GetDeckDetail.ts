import type { CardTemplate } from '../cards/Card';
import type { NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { CatalogGateway } from '../catalog/CatalogGateway';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { DeckOverview } from '../progress/DeckOverview';
import type { DeckId } from '../shared/ids';
import type { GetDeckOverviews } from './GetDeckOverviews';

export interface DeckDetail {
  deck: Deck;
  noteCount: number;
  /** Modos disponíveis: os do deck adicionado ou os oferecidos pelo catálogo. */
  templates: CardTemplate[];
  preview: string[];
  /** null = ainda não está no dispositivo. */
  overview: DeckOverview | null;
}

const PREVIEW_SIZE = 5;
const previewOf = (notes: Note[]) => notes.slice(0, PREVIEW_SIZE).map((n) => n.fields.expression);

/** Detalhe de um deck, adicionado ou ainda só no catálogo. */
export class GetDeckDetail {
  constructor(
    private readonly deps: {
      decks: DeckRepository;
      notes: NoteRepository;
      catalog: CatalogGateway;
      overviews: GetDeckOverviews;
    },
  ) {}

  async execute(deckId: DeckId): Promise<DeckDetail> {
    const deck = await this.deps.decks.findById(deckId);
    if (!deck) return this.fromCatalog(deckId);

    const notes = await this.deps.notes.findByDeck(deckId);
    const overview = await this.deps.overviews.overview(deck);
    return { deck, noteCount: notes.length, templates: overview.templates, preview: previewOf(notes), overview };
  }

  private async fromCatalog(deckId: DeckId): Promise<DeckDetail> {
    const { deck, notes, templates } = await this.deps.catalog.download(deckId);
    return { deck, noteCount: notes.length, templates, preview: previewOf(notes), overview: null };
  }
}
