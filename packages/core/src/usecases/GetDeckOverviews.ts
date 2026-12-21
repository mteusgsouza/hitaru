import type { CardRepository } from '../cards/CardRepository';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import { progressOf, templatesOf, type DeckOverview } from '../progress/DeckOverview';
import type { ReviewLogRepository } from '../review/ReviewLog';
import type { Clock } from '../shared/clock';
import { GetStudyQueue } from './GetStudyQueue';

export interface GetDeckOverviewsDeps {
  decks: DeckRepository;
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  clock: Clock;
}

/** Decks no dispositivo com o que há para hoje e o progresso de cada um. */
export class GetDeckOverviews {
  private readonly queue: GetStudyQueue;

  constructor(private readonly deps: GetDeckOverviewsDeps) {
    this.queue = new GetStudyQueue(deps);
  }

  async execute(): Promise<DeckOverview[]> {
    const decks = await this.deps.decks.findAll();
    return Promise.all(decks.map((deck) => this.overview(deck)));
  }

  async overview(deck: Deck): Promise<DeckOverview> {
    const cards = await this.deps.cards.findByDeck(deck.id);
    const templates = templatesOf(cards);
    const today: DeckOverview['today'] = {};
    for (const template of templates) {
      const { reviews, newCards } = await this.queue.execute([deck.id], deck.limits, template);
      today[template] = { reviews: reviews.length, newCards: newCards.length };
    }
    const noteCount = new Set(cards.map((c) => c.noteId)).size;
    return { deck, noteCount, templates, today, ...progressOf(cards) };
  }
}
