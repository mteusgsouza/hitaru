import { isNew, type Card, type CardTemplate } from '../cards/Card';
import type { Deck } from '../decks/Deck';

/** Intervalo a partir do qual o card conta como dominado ("mature" no Anki). */
export const MASTERED_INTERVAL_DAYS = 21;

export interface ModeCount {
  reviews: number;
  newCards: number;
}

export interface DeckOverview {
  deck: Deck;
  noteCount: number;
  templates: CardTemplate[];
  /** O que há para estudar hoje, separado por modo. */
  today: Partial<Record<CardTemplate, ModeCount>>;
  /** Frações de 0 a 1 sobre todos os cards do deck. */
  studied: number;
  mastered: number;
}

const TEMPLATE_ORDER: CardTemplate[] = ['recognition', 'recall', 'writing'];

export function templatesOf(cards: { template: CardTemplate }[]): CardTemplate[] {
  return TEMPLATE_ORDER.filter((t) => cards.some((c) => c.template === t));
}

const fraction = (cards: Card[], test: (c: Card) => boolean) =>
  cards.length === 0 ? 0 : cards.filter(test).length / cards.length;

export function progressOf(cards: Card[]) {
  return {
    studied: fraction(cards, (c) => !isNew(c)),
    mastered: fraction(cards, (c) => c.srs.phase === 'review' && c.srs.scheduledDays >= MASTERED_INTERVAL_DAYS),
  };
}

/** Cards para hoje somando os modos. Com limite dividido pelo deck, os novos não se somam. */
export function dueTotal(overview: DeckOverview): number {
  const modes = Object.values(overview.today);
  const reviews = modes.reduce((sum, m) => sum + m.reviews, 0);
  const news = modes.map((m) => m.newCards);
  const perMode = overview.deck.limits.newScope === 'mode';
  return reviews + (perMode ? news.reduce((sum, n) => sum + n, 0) : Math.max(0, ...news));
}
