import {
  DEFAULT_LIMITS,
  type CardTemplate,
  type DeckCategory,
  type DeckId,
  type DeckPackage,
  type Note,
  type NoteId,
  type UserId,
} from '@hitaru/core';

/** Uma nota como o servidor a guarda. */
interface CatalogNote {
  id: string;
  expression: string;
  reading: string;
  meaning: string;
  extra: Record<string, string>;
  tags: string[];
}

/** O que `get_catalog_deck` devolve. */
export interface CatalogDeckRow {
  id: string;
  owner_id: string | null;
  author_name: string | null;
  title: string;
  description: string;
  category: DeckCategory;
  tags: string[];
  version: number;
  templates: CardTemplate[];
  notes: CatalogNote[];
  created_at: string;
  updated_at: string;
}

/** Só o conteúdo sai do aparelho: limites, GUIDs do Anki e ligações com outros decks ficam nele. */
export function contentOf({ deck, notes, templates }: DeckPackage) {
  const { id, title, description, category, tags } = deck;
  return {
    id, title, description, category, tags, templates,
    notes: notes.map(({ id: noteId, fields, tags: noteTags }): CatalogNote => ({ id: noteId, ...fields, tags: noteTags })),
  };
}

/**
 * O id ganha o do deck na frente: um deck da comunidade nunca substitui notas de outro no aparelho,
 * e dois aparelhos que o adicionam continuam criando os mesmos cards.
 */
function noteOf(deckId: DeckId, { id, tags, ...fields }: CatalogNote): Note {
  const own = `${deckId}/${id}`;
  return { id: own as NoteId, deckId, guid: own, fields, tags };
}

export function packageOf(row: CatalogDeckRow): DeckPackage {
  const id = row.id as DeckId;
  const { title, description, category, tags, version, templates } = row;
  return {
    deck: {
      id, title, description, category, tags, version,
      ownerId: row.owner_id as UserId | null,
      visibility: 'public',
      origin: { kind: row.owner_id ? 'original' : 'official' },
      limits: DEFAULT_LIMITS,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    },
    notes: row.notes.map((n) => noteOf(id, n)),
    templates,
    authorName: row.author_name,
  };
}
