import type { CatalogDeckSummary, CatalogQuery, CatalogReader } from '../catalog/CatalogGateway';
import type { DeckRepository } from '../decks/DeckRepository';

export interface CatalogResult extends CatalogDeckSummary {
  /** Já está no dispositivo. */
  added: boolean;
}

export interface CatalogSearch {
  results: CatalogResult[];
  /** false = o servidor não respondeu: faltam os decks da comunidade. */
  complete: boolean;
}

/** Tela "Explorar": catálogo marcado com o que o usuário já tem. */
export class SearchCatalog {
  constructor(private readonly deps: { catalog: CatalogReader; decks: DeckRepository }) {}

  async execute(query: CatalogQuery = {}): Promise<CatalogSearch> {
    const [page, local] = await Promise.all([this.deps.catalog.search(query), this.deps.decks.findAll()]);
    const added = new Set(local.map((d) => d.id));
    return { results: page.decks.map((d) => ({ ...d, added: added.has(d.id) })), complete: page.complete };
  }
}
