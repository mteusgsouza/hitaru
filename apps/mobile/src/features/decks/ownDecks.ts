import type { Deck, DeckOverview } from '@hitaru/core';
import { LOCAL_USER_ID } from '@/di/currentUser';

export const isOwn = ({ deck }: DeckOverview): boolean => deck.ownerId === LOCAL_USER_ID;

/** Os decks do usuário, do mexido por último ao mais antigo. */
export const ownDecks = (overviews: DeckOverview[]): Deck[] =>
  overviews.filter(isOwn).map((o) => o.deck).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
