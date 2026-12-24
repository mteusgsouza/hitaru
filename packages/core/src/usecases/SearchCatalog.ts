import type { CatalogDeckSummary, CatalogPage, CatalogQuery, CatalogReader } from '../catalog/CatalogGateway';
import type { DeckRepository } from '../decks/DeckRepository';

export interface CatalogResult extends CatalogDeckSummary {
  /** Já está no dispositivo. */
  added: boolean;
}

export interface CatalogSearch {
  results: CatalogResult[];
  /** false = o servidor não respondeu: faltam os decks da comunidade. */
  complete: boolean;
  /** Há mais decks além destas páginas. */
  more: boolean;
}

/** Tela "Explorar": catálogo marcado com o que o usuário já tem. */
export class SearchCatalog {
  constructor(private readonly deps: { catalog: CatalogReader; decks: DeckRepository }) {}

  /** As primeiras `pages` páginas da busca. */
  async execute(query: CatalogQuery = {}, pages = 1): Promise<CatalogSearch> {
    const [found, local] = await Promise.all([this.collect(query, pages), this.deps.decks.findAll()]);
    const added = new Set(local.map((d) => d.id));
    return {
      results: found.decks.map((d) => ({ ...d, added: added.has(d.id) })),
      complete: found.complete,
      more: found.next !== null,
    };
  }

  private async collect(query: CatalogQuery, pages: number): Promise<CatalogPage> {
    let page = await this.deps.catalog.search(query);
    // Um deck publicado entre dois pedidos empurra os outros: o mesmo pode vir em duas páginas.
    const decks = new Map(page.decks.map((d) => [d.id, d]));
    for (let read = 1; read < pages && page.next !== null; read++) {
      page = await this.deps.catalog.search({ ...query, offset: page.next });
      page.decks.forEach((d) => decks.set(d.id, d));
    }
    return { ...page, decks: [...decks.values()] };
  }
}
