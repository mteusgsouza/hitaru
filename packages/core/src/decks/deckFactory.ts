import type { DeckId, UserId } from '../shared/ids';
import { DEFAULT_LIMITS, type Deck, type DeckCategory, type DeckOrigin } from './Deck';

export interface NewDeckInput {
  id: DeckId;
  ownerId: UserId;
  title: string;
  description?: string;
  category?: DeckCategory;
  tags?: string[];
  origin?: DeckOrigin;
  now: Date;
}

export function createOriginalDeck(input: NewDeckInput): Deck {
  return {
    id: input.id,
    ownerId: input.ownerId,
    title: input.title.trim(),
    description: input.description ?? '',
    category: input.category ?? 'other',
    tags: input.tags ?? [],
    visibility: 'private',
    origin: input.origin ?? { kind: 'original' },
    version: 1,
    limits: DEFAULT_LIMITS,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

/** A versão pessoal de um deck: editável, privada e ligada ao original. */
export function forkOf(source: Deck, id: DeckId, ownerId: UserId, now: Date): Deck {
  return {
    ...source,
    id,
    ownerId,
    title: `${source.title} (minha)`,
    tags: [...source.tags],
    visibility: 'private',
    // A cópia de um deck importado continua privada para sempre.
    origin:
      source.origin.kind === 'imported'
        ? source.origin
        : { kind: 'fork', parentDeckId: source.id, parentVersion: source.version },
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}
