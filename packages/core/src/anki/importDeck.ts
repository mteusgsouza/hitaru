import type { Card, CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { Deck } from '../decks/Deck';
import type { ReviewLog } from '../review/ReviewLog';
import { newSrsState } from '../review/SrsState';
import type { CardId } from '../shared/ids';
import type { TransactionalRepositories } from '../shared/UnitOfWork';
import type { AnkiNoteType, AnkiPackage } from './AnkiPackage';
import { mapFields, type FieldMapping } from './fieldMapping';
import { groupBy, type ImportedNote } from './importGroups';
import { cardLinkId, type AnkiCardLink, type AnkiNoteLink } from './links';
import { mergeProgress } from './merge';
import type { AnkiCardProgress } from './ports';
import { modesOfTemplates } from './templateModes';

export interface ImportItem {
  source: ImportedNote;
  /** A nota do app: já existente (mesmo GUID) ou recém-criada, ainda sem os campos. */
  note: Note;
  isNew: boolean;
}

export interface ImportContext {
  pkg: AnkiPackage;
  mappings: ReadonlyMap<number, FieldMapping>;
  now: Date;
  nextId: () => string;
}

/** O que será gravado num deck. */
interface Changes {
  notes: Note[];
  cards: Card[];
  logs: ReviewLog[];
  noteLinks: AnkiNoteLink[];
  cardLinks: AnkiCardLink[];
}

/** Um lote grande num só comando estoura a memória do SQLite na web. */
const BATCH = 1000;

export async function inBatches<T>(items: T[], save: (batch: T[]) => Promise<void>): Promise<void> {
  for (let i = 0; i < items.length; i += BATCH) await save(items.slice(i, i + BATCH));
}

async function loadDeck({ cards, reviewLogs, anki }: TransactionalRepositories, deck: Deck) {
  const [cardLinks, noteLinks] = [await anki.findCards(deck.id), await anki.findNotes(deck.id)];
  return {
    cards: new Map((await cards.findByDeck(deck.id)).map((c) => [`${c.noteId}:${c.template}`, c])),
    logs: groupBy(await reviewLogs.findByDeck(deck.id), (l) => l.cardId),
    cardLinks: new Map(cardLinks.map((l) => [l.id, l])),
    noteLinks: new Map(noteLinks.map((l) => [l.id, l])),
  };
}

type DeckState = Awaited<ReturnType<typeof loadDeck>>;

/** Junta as notas de um deck do Anki ao que já está no app. */
class DeckImport {
  readonly changes: Changes = { notes: [], cards: [], logs: [], noteLinks: [], cardLinks: [] };
  private readonly types: Map<number, { type: AnkiNoteType; mapping: FieldMapping; modes: (CardTemplate | null)[] }>;

  constructor(
    private readonly state: DeckState,
    private readonly context: ImportContext,
  ) {
    this.types = new Map(
      context.pkg.noteTypes.flatMap((type) => {
        const mapping = context.mappings.get(type.id);
        return mapping ? [[type.id, { type, mapping, modes: modesOfTemplates(type, mapping) }] as const] : [];
      }),
    );
  }

  add({ source, note, isNew }: ImportItem): void {
    const kind = this.types.get(source.note.noteTypeId);
    if (!kind) return;
    const link = this.state.noteLinks.get(note.id);
    if (isNew || (link && source.note.mod > link.note.mod)) {
      const fields = mapFields(kind.type, source.note.fields, kind.mapping);
      this.changes.notes.push({ ...note, fields, tags: source.note.tags });
      this.changes.noteLinks.push({ id: note.id, deckId: note.deckId, note: source.note });
    } else if (!link) {
      this.changes.noteLinks.push({ id: note.id, deckId: note.deckId, note: source.note });
    }
    for (const progress of source.cards) this.addCard(note, progress, kind.modes[progress.card.ord] ?? null);
  }

  private addCard(note: Note, progress: AnkiCardProgress, mode: CardTemplate | null): void {
    const id = cardLinkId(note.id, progress.card.ord);
    const link = this.state.cardLinks.get(id) ?? null;
    if (!mode) {
      this.changes.cardLinks.push({ id, deckId: note.deckId, cardId: null, ...progress });
      return;
    }
    const existing = this.state.cards.get(`${note.id}:${mode}`);
    const card = existing ?? this.newCard(note, mode, progress);
    const logs = this.state.logs.get(card.id) ?? [];
    const merged = mergeProgress({ card, logs, link }, progress, this.context.now);
    this.changes.cards.push(merged.card);
    this.changes.logs.push(...merged.newLogs);
    this.changes.cardLinks.push({ id, deckId: note.deckId, cardId: card.id, card: merged.ankiCard, reviews: merged.reviews });
  }

  private newCard(note: Note, template: CardTemplate, { card }: AnkiCardProgress): Card {
    const id = this.context.nextId() as CardId;
    const srs = newSrsState(this.context.now);
    return { id, noteId: note.id, deckId: note.deckId, template, srs, suspended: card.queue === -1 };
  }
}

export async function importIntoDeck(
  tx: TransactionalRepositories,
  deck: Deck,
  items: ImportItem[],
  context: ImportContext,
): Promise<void> {
  const work = new DeckImport(await loadDeck(tx, deck), context);
  items.forEach((item) => work.add(item));
  const { notes, cards, logs, noteLinks, cardLinks } = work.changes;

  await tx.decks.save({ ...deck, updatedAt: context.now });
  await saveSource(tx, deck, context.pkg);
  await inBatches(notes, (batch) => tx.notes.saveMany(batch));
  await inBatches(cards, (batch) => tx.cards.saveMany(batch));
  await inBatches(logs, (batch) => tx.reviewLogs.appendMany(batch));
  await inBatches(noteLinks, (batch) => tx.anki.saveNotes(batch));
  await inBatches(cardLinks, (batch) => tx.anki.saveCards(batch));
}

const byId = <T extends { id: number }>(older: T[], newer: T[]): T[] => [
  ...new Map([...older, ...newer].map((item) => [item.id, item])).values(),
];

async function saveSource(tx: TransactionalRepositories, deck: Deck, pkg: AnkiPackage): Promise<void> {
  const known = await tx.anki.findSource(deck.id);
  await tx.anki.saveSource({
    id: deck.id,
    decks: byId(known?.decks ?? [], pkg.decks),
    noteTypes: byId(known?.noteTypes ?? [], pkg.noteTypes),
  });
}
