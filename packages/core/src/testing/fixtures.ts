import type { Note } from '../cards/Note';
import type { DeckPackage } from '../catalog/CatalogGateway';
import { DEFAULT_LIMITS, type Deck } from '../decks/Deck';
import type { DeckId, NoteId } from '../shared/ids';

export function anOfficialDeck(overrides: Partial<Deck> = {}): Deck {
  const at = new Date('2026-01-01T00:00:00Z');
  return {
    id: 'deck-n5' as DeckId,
    ownerId: null,
    title: 'Kanji JLPT N5',
    description: '80 kanji do N5',
    category: 'kanji',
    tags: ['jlpt', 'n5'],
    visibility: 'public',
    origin: { kind: 'official' },
    version: 3,
    limits: DEFAULT_LIMITS,
    createdAt: at,
    updatedAt: at,
    ...overrides,
  };
}

export function aNote(deckId: DeckId, n: number, expression = '日'): Note {
  return {
    id: `note-${n}` as NoteId,
    deckId,
    guid: `guid-${n}`,
    fields: { expression, reading: 'にち', meaning: 'dia, sol', extra: {} },
    tags: [],
  };
}

export function aDeckPackage(noteCount = 3): DeckPackage {
  const deck = anOfficialDeck();
  const notes = Array.from({ length: noteCount }, (_, i) => aNote(deck.id, i + 1));
  return { deck, notes, templates: ['recognition', 'writing'] };
}
