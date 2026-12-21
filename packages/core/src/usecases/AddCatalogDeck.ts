import type { CatalogGateway } from '../catalog/CatalogGateway';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { CardTemplate } from '../cards/Card';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { Clock } from '../shared/clock';
import { DomainError } from '../shared/errors';
import type { CardId, DeckId, IdGenerator } from '../shared/ids';
import { buildCards } from './buildCards';

export interface AddCatalogDeckDeps {
  catalog: CatalogGateway;
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  ids: IdGenerator;
  clock: Clock;
}

/** "Escolher o que estudar": baixa um deck pronto do catálogo para o dispositivo. */
export class AddCatalogDeck {
  constructor(private readonly deps: AddCatalogDeckDeps) {}

  /** `templates` escolhe os modos de estudo; sem ele, valem os do catálogo. */
  async execute(catalogDeckId: DeckId, templates?: CardTemplate[]): Promise<Deck> {
    if (templates && templates.length === 0) {
      throw new DomainError('no_study_mode', 'Escolha pelo menos um modo de estudo.');
    }

    const existing = await this.deps.decks.findById(catalogDeckId);
    if (existing) return existing;

    const pkg = await this.deps.catalog.download(catalogDeckId);
    const now = this.deps.clock.now();
    const cards = buildCards(pkg.notes, templates ?? pkg.templates, now, () => this.deps.ids.next() as CardId);

    await this.deps.decks.save(pkg.deck);
    await this.deps.notes.saveMany(pkg.notes);
    await this.deps.cards.saveMany(cards);
    return pkg.deck;
  }
}
