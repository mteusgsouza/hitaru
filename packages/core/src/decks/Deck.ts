import type { DeckId, UserId } from '../shared/ids';

export type DeckVisibility = 'private' | 'public';

/** De onde o deck veio: catálogo oficial, criado do zero ou derivado de outro. */
export type DeckOrigin =
  | { kind: 'official' }
  | { kind: 'original' }
  | { kind: 'fork'; parentDeckId: DeckId; parentVersion: number };

export type DeckCategory = 'kana' | 'kanji' | 'vocabulary' | 'grammar' | 'other';

export interface DeckLimits {
  newPerDay: number;
  reviewsPerDay: number;
}

export interface Deck {
  id: DeckId;
  /** null = deck oficial (sem dono, somente leitura). */
  ownerId: UserId | null;
  title: string;
  description: string;
  category: DeckCategory;
  tags: string[];
  visibility: DeckVisibility;
  origin: DeckOrigin;
  /** Incrementa a cada publicação; permite propagar atualizações para forks. */
  version: number;
  limits: DeckLimits;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_LIMITS: DeckLimits = { newPerDay: 10, reviewsPerDay: 200 };

export function canEdit(deck: Deck, userId: UserId): boolean {
  return deck.ownerId === userId;
}
