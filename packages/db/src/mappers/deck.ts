import type { Deck, DeckCategory, DeckId, DeckOrigin, DeckVisibility, NewCardScope, UserId } from '@hitaru/core';

export interface DeckRow {
  id: string;
  owner_id: string | null;
  title: string;
  description: string;
  category: string;
  tags: string;
  visibility: string;
  origin_kind: string;
  parent_deck_id: string | null;
  parent_version: number | null;
  version: number;
  new_per_day: number;
  new_scope: string;
  reviews_per_day: number;
  created_at: number;
  updated_at: number;
}

/** O limite já foi de cada deck; a coluna continua porque é obrigatória e aparelhos desatualizados a leem. */
const LEGACY_NEW_PER_DAY = 10;

export function deckToRow(deck: Deck): DeckRow {
  const fork = deck.origin.kind === 'fork' ? deck.origin : null;
  return {
    id: deck.id,
    owner_id: deck.ownerId,
    title: deck.title,
    description: deck.description,
    category: deck.category,
    tags: JSON.stringify(deck.tags),
    visibility: deck.visibility,
    origin_kind: deck.origin.kind,
    parent_deck_id: fork?.parentDeckId ?? null,
    parent_version: fork?.parentVersion ?? null,
    version: deck.version,
    new_per_day: LEGACY_NEW_PER_DAY,
    new_scope: deck.limits.newScope,
    reviews_per_day: deck.limits.reviewsPerDay,
    created_at: deck.createdAt.getTime(),
    updated_at: deck.updatedAt.getTime(),
  };
}

function originOf(row: DeckRow): DeckOrigin {
  if (row.origin_kind !== 'fork') return { kind: row.origin_kind as Exclude<DeckOrigin['kind'], 'fork'> };
  return { kind: 'fork', parentDeckId: row.parent_deck_id as DeckId, parentVersion: row.parent_version ?? 1 };
}

export function deckFromRow(row: DeckRow): Deck {
  return {
    id: row.id as DeckId,
    ownerId: row.owner_id as UserId | null,
    title: row.title,
    description: row.description,
    category: row.category as DeckCategory,
    tags: JSON.parse(row.tags) as string[],
    visibility: row.visibility as DeckVisibility,
    origin: originOf(row),
    version: row.version,
    limits: {
      newScope: row.new_scope as NewCardScope,
      reviewsPerDay: row.reviews_per_day,
    },
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}
