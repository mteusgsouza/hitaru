import type { AnkiNote, AnkiPackage } from './AnkiPackage';
import type { AnkiCardProgress } from './ports';

/** Uma nota do arquivo com os cards e o histórico deles. */
export interface ImportedNote {
  note: AnkiNote;
  cards: AnkiCardProgress[];
}

/** O que vira um deck do app: um deck de primeiro nível do Anki com todos os subdecks. */
export interface ImportGroup {
  title: string;
  notes: ImportedNote[];
}

export function groupBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const list = groups.get(key(item));
    if (list) list.push(item);
    else groups.set(key(item), [item]);
  }
  return groups;
}

/** Os cards novos do Anki seguem `due` (a posição na fila). */
const position = ({ cards }: ImportedNote) =>
  Math.min(...cards.map(({ card }) => (card.type === 0 ? card.due : Number.MAX_SAFE_INTEGER)));

export function importGroups(pkg: AnkiPackage): ImportGroup[] {
  const reviews = groupBy(pkg.reviews, (r) => r.cardId);
  const cards = groupBy([...pkg.cards].sort((a, b) => a.ord - b.ord), (c) => c.noteId);
  const roots = new Map(pkg.decks.map((d) => [d.id, d.name.split('::')[0]!]));

  const notes = pkg.notes.flatMap((note): ImportedNote[] => {
    const own = cards.get(note.id) ?? [];
    return own.length > 0 ? [{ note, cards: own.map((card) => ({ card, reviews: reviews.get(card.id) ?? [] })) }] : [];
  });
  const byRoot = groupBy(notes, (n) => roots.get(n.cards[0]!.card.deckId) ?? 'Anki');
  return [...byRoot].map(([title, group]) => ({
    title,
    notes: group.map((n) => ({ n, at: position(n) })).sort((a, b) => a.at - b.at || a.n.note.id - b.n.note.id).map(({ n }) => n),
  }));
}
