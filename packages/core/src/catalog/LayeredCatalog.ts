import { DomainError } from '../shared/errors';
import type { DeckId } from '../shared/ids';
import type { BundledCatalog } from './BundledCatalog';
import type { CatalogGateway, CatalogPage, CatalogQuery, DeckPackage, DeckReport } from './CatalogGateway';

/** Os decks do app mais os do servidor. Sem servidor ou sem conexão, os do app continuam disponíveis. */
export class LayeredCatalog implements CatalogGateway {
  constructor(
    private readonly bundled: BundledCatalog,
    /** null = build sem servidor. */
    private readonly remote: CatalogGateway | null,
  ) {}

  async search(query: CatalogQuery): Promise<CatalogPage> {
    const own = await this.bundled.search(query);
    if (!this.remote) return own;
    const page = await this.remote.search(query).catch((): CatalogPage => ({ decks: [], complete: false, next: null }));
    // O mesmo deck nos dois lados é aberto a partir do app: é essa versão que aparece.
    const community = page.decks.filter((d) => !this.bundled.has(d.id));
    // Os do app vêm todos na primeira página; as seguintes são só do servidor.
    return { ...page, decks: query.offset ? community : [...own.decks, ...community] };
  }

  download(id: DeckId): Promise<DeckPackage> {
    return this.remote && !this.bundled.has(id) ? this.remote.download(id) : this.bundled.download(id);
  }

  latestVersion = async (id: DeckId) =>
    this.remote && !this.bundled.has(id) ? this.remote.latestVersion(id) : this.bundled.latestVersion(id);

  publish = async (pkg: DeckPackage, authorName: string) => this.server().publish(pkg, authorName);
  unpublish = async (id: DeckId) => this.server().unpublish(id);
  report = async (report: DeckReport) => this.server().report(report);
  authorName = async () => this.server().authorName();

  private server(): CatalogGateway {
    if (!this.remote) throw new DomainError('no_cloud', 'Esta versão do app não tem comunidade.');
    return this.remote;
  }
}
