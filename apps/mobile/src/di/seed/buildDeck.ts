import {
  DEFAULT_LIMITS,
  type CardTemplate,
  type DeckCategory,
  type DeckId,
  type DeckPackage,
  type NoteId,
} from '@hitaru/core';

export interface SeedEntry {
  expression: string;
  reading: string;
  meaning: string;
  /** Exemplos (frases originais) e observações. */
  extra?: Record<string, string>;
}

export interface SeedDeck {
  id: string;
  title: string;
  description: string;
  category: DeckCategory;
  tags: string[];
  /** Modos sugeridos ao adicionar; os demais o usuário liga no detalhe do deck. */
  templates?: CardTemplate[];
  /** Sobe quando o conteúdo muda: é o que avisa quem já tem o deck. */
  version?: number;
  entries: SeedEntry[];
}

const TEMPLATES: CardTemplate[] = ['recognition', 'recall'];
const SEED_DATE = new Date('2026-01-01T00:00:00Z');

/** Transforma a lista compacta do seed num pacote oficial do catálogo. */
export function officialPackage({ id, entries, templates = TEMPLATES, version = 1, ...info }: SeedDeck): DeckPackage {
  const deckId = id as DeckId;
  return {
    deck: {
      ...info,
      id: deckId,
      ownerId: null,
      visibility: 'public',
      origin: { kind: 'official' },
      version,
      limits: DEFAULT_LIMITS,
      createdAt: SEED_DATE,
      updatedAt: SEED_DATE,
    },
    notes: entries.map(({ expression, reading, meaning, extra = {} }, i) => ({
      id: `${id}-${i}` as NoteId,
      deckId,
      guid: `${id}-${i}`,
      fields: { expression, reading, meaning, extra },
      tags: [],
    })),
    templates,
  };
}
