import type { CatalogDeckSummary, CatalogGateway, CatalogQuery } from '../catalog/CatalogGateway';
import type { DeckRepository } from '../decks/DeckRepository';

export interface CatalogResult extends CatalogDeckSummary {
  /** Já está no dispositivo. */
  added: boolean;
}

/** Tela "Explorar": catálogo marcado com o que o usuário já tem. */
export class SearchCatalog {
  constructor(private readonly deps: { catalog: CatalogGateway; decks: DeckRepository }) {}

  async execute(query: CatalogQuery = {}): Promise<CatalogResult[]> {
    const [results, local] = await Promise.all([this.deps.catalog.search(query), this.deps.decks.findAll()]);
    const added = new Set(local.map((d) => d.id));
    return results.map((r) => ({ ...r, added: added.has(r.id) }));
  }
}
