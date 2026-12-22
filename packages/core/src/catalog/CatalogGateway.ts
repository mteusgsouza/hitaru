import type { CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { Deck, DeckCategory } from '../decks/Deck';
import type { DeckId } from '../shared/ids';

/** Resumo exibido na tela Explorar. */
export interface CatalogDeckSummary {
  id: DeckId;
  title: string;
  description: string;
  category: DeckCategory;
  official: boolean;
  authorName: string | null;
  cardCount: number;
  version: number;
}

/** Conteúdo completo de um deck, para baixar ou publicar. */
export interface DeckPackage {
  deck: Deck;
  notes: Note[];
  templates: CardTemplate[];
}

export interface CatalogQuery {
  text?: string;
  category?: DeckCategory;
  /** Etiqueta exata, ex.: "n5". */
  tag?: string;
  officialOnly?: boolean;
}

/** Porta para o catálogo remoto (decks oficiais e da comunidade). */
export interface CatalogGateway {
  search(query: CatalogQuery): Promise<CatalogDeckSummary[]>;
  download(id: DeckId): Promise<DeckPackage>;
  publish(pkg: DeckPackage): Promise<void>;
}
