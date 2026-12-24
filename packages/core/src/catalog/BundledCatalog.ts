import type { Deck } from '../decks/Deck';
import { NotFoundError } from '../shared/errors';
import type { DeckId } from '../shared/ids';
import type { CatalogDeckSummary, CatalogPage, CatalogQuery, CatalogReader, DeckPackage } from './CatalogGateway';

function matchesQuery(deck: Deck, { text, category, tag, officialOnly }: CatalogQuery): boolean {
  const haystack = [deck.title, deck.description, ...deck.tags].join(' ').toLowerCase();
  return (
    haystack.includes(text?.trim().toLowerCase() ?? '') &&
    (!category || deck.category === category) &&
    (!tag || deck.tags.includes(tag)) &&
    (!officialOnly || deck.origin.kind === 'official')
  );
}

const summaryOf = ({ deck, notes, authorName = null }: DeckPackage): CatalogDeckSummary => ({
  id: deck.id,
  title: deck.title,
  description: deck.description,
  category: deck.category,
  official: deck.origin.kind === 'official',
  authorName,
  cardCount: notes.length,
  version: deck.version,
});

/** Decks que vêm dentro do app: funcionam sem conta e sem conexão. */
export class BundledCatalog implements CatalogReader {
  constructor(private readonly packages: DeckPackage[] = []) {}

  has = (id: DeckId): boolean => this.packages.some((p) => p.deck.id === id);

  search = async (query: CatalogQuery = {}): Promise<CatalogPage> => ({
    decks: this.packages.filter((p) => matchesQuery(p.deck, query)).map(summaryOf),
    complete: true,
    next: null,
  });

  latestVersion = async (id: DeckId) => this.packages.find((p) => p.deck.id === id)?.deck.version ?? null;

  download = async (id: DeckId): Promise<DeckPackage> => {
    const pkg = this.packages.find((p) => p.deck.id === id);
    if (!pkg) throw new NotFoundError('Deck do catálogo', id);
    return { ...pkg, deck: { ...pkg.deck }, notes: pkg.notes.map((n) => ({ ...n })), templates: [...pkg.templates] };
  };
}
