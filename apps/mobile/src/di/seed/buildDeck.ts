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
  /**
   * Para listas em ordem alfabética: depois destes primeiros itens, os outros são apresentados espalhados.
   * Senão, os cards novos do dia seriam todos parecidos (青, 青い, 赤, 赤い...).
   */
  spreadAfter?: number;
  entries: SeedEntry[];
}

const TEMPLATES: CardTemplate[] = ['recognition', 'recall'];
const SEED_DATE = new Date('2026-01-01T00:00:00Z');

/** De quantos em quantos itens a lista espalhada anda. */
const STRIDE = 23;

/** Pega um item a cada `STRIDE` e recomeça do seguinte, até passar por todos: a mesma ordem em todo aparelho. */
export function spread<T>(items: readonly T[], after: number): T[] {
  const rest = items.slice(after);
  const passes = Array.from({ length: STRIDE }, (_, start) => rest.filter((__, i) => i % STRIDE === start));
  return [...items.slice(0, after), ...passes.flat()];
}

/** Transforma a lista compacta do seed num pacote oficial do catálogo. */
export function officialPackage({ id, entries, templates = TEMPLATES, version = 1, spreadAfter, ...info }: SeedDeck): DeckPackage {
  const deckId = id as DeckId;
  // O id vem da posição na lista, não da ordem de apresentação.
  const notes = entries.map(({ expression, reading, meaning, extra = {} }, i) => ({
    id: `${id}-${i}` as NoteId,
    deckId,
    guid: `${id}-${i}`,
    fields: { expression, reading, meaning, extra },
    tags: [],
  }));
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
    notes: spreadAfter === undefined ? notes : spread(notes, spreadAfter),
    templates,
  };
}
