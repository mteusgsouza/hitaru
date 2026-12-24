import type { DeckId, UserId } from '../shared/ids';

export type DeckVisibility = 'private' | 'public';

/** De onde o deck veio: catálogo oficial, criado do zero, trazido do Anki ou derivado de outro. */
export type DeckOrigin =
  | { kind: 'official' }
  | { kind: 'original' }
  | { kind: 'imported' }
  | { kind: 'fork'; parentDeckId: DeckId; parentVersion: number };

export type DeckCategory = 'kana' | 'kanji' | 'vocabulary' | 'grammar' | 'other';

/** Se o limite de novos vale para cada modo de estudo ou é dividido entre os modos do deck. */
export type NewCardScope = 'mode' | 'deck';

/** Quantos cards novos por dia é preferência do usuário, igual em todos os decks (`StudySettings`). */
export interface DeckLimits {
  newScope: NewCardScope;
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

export const DEFAULT_LIMITS: DeckLimits = { newScope: 'mode', reviewsPerDay: 200 };

/** Decks trazidos do Anki podem ter conteúdo de terceiros: ficam só no aparelho do usuário. */
export const canPublish = (deck: Deck): boolean => deck.origin.kind !== 'imported';

export function canEdit(deck: Deck, userId: UserId): boolean {
  return deck.ownerId === userId;
}
