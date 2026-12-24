import {
  DomainError,
  NotFoundError,
  type CatalogDeckSummary,
  type CatalogGateway,
  type CatalogPage,
  type CatalogQuery,
  type DeckId,
  type DeckPackage,
  type DeckReport,
} from '@hitaru/core';
import { contentOf, packageOf, type CatalogDeckRow } from './catalogRows';
import { callRpc, type RpcClient } from './rpc';

interface SummaryRow {
  id: string;
  title: string;
  description: string;
  category: CatalogDeckSummary['category'];
  official: boolean;
  author_name: string | null;
  card_count: number;
  version: number;
}

const summaryOf = ({ id, author_name, card_count, ...row }: SummaryRow): CatalogDeckSummary => ({
  ...row,
  id: id as DeckId,
  authorName: author_name,
  cardCount: card_count,
});

/** Com sinal ruim, melhor mostrar logo os decks do app do que esperar sem fim. */
const READ_TIMEOUT_MS = 8000;
const PAGE_SIZE = 50;

export class SupabaseCatalog implements CatalogGateway {
  constructor(
    private readonly client: RpcClient,
    private readonly timeoutMs = READ_TIMEOUT_MS,
    private readonly pageSize = PAGE_SIZE,
  ) {}

  async search({ text, category, tag, officialOnly, offset = 0 }: CatalogQuery): Promise<CatalogPage> {
    const args = {
      search_text: text?.trim() ?? '',
      only_category: category ?? null,
      only_tag: tag ?? null,
      only_official: officialOnly ?? false,
      skip: offset,
      // Um a mais, só para saber se há outra página.
      page_size: this.pageSize + 1,
    };
    const rows = (await this.read('search_catalog_page', args)) as SummaryRow[];
    const next = rows.length > this.pageSize ? offset + this.pageSize : null;
    return { decks: rows.slice(0, this.pageSize).map(summaryOf), complete: true, next };
  }

  async download(id: DeckId): Promise<DeckPackage> {
    const [row] = (await this.read('get_catalog_deck', { deck: id })) as CatalogDeckRow[];
    if (!row) throw new NotFoundError('Deck do catálogo', id);
    return packageOf(row);
  }

  async latestVersion(id: DeckId): Promise<number | null> {
    const [row] = (await this.read('catalog_deck_version', { deck: id })) as { version: number }[];
    return row?.version ?? null;
  }

  async publish(pkg: DeckPackage, authorName: string): Promise<number> {
    const args = { pkg: contentOf(pkg), author: authorName };
    const [row] = (await callRpc(this.client, 'publish_deck', args)) as { version: number }[];
    if (!row) throw new DomainError('cloud', 'O servidor não respondeu como esperado. Tente de novo.');
    return row.version;
  }

  async unpublish(id: DeckId): Promise<void> {
    await callRpc(this.client, 'withdraw_deck', { deck: id });
  }

  async report({ deckId, reason, details }: DeckReport): Promise<void> {
    await callRpc(this.client, 'report_deck', { deck: deckId, reason, details });
  }

  async authorName(): Promise<string | null> {
    const [row] = (await this.read('my_author_name', {})) as { name: string }[];
    return row?.name ?? null;
  }

  private async read(name: string, args: Record<string, unknown>): Promise<unknown> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      const error = new DomainError('offline', 'O servidor demorou para responder. Tente de novo.');
      timer = setTimeout(() => reject(error), this.timeoutMs);
    });
    try {
      return await Promise.race([callRpc(this.client, name, args), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }
}
