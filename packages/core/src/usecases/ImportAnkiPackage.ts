import type { AnkiPackage } from '../anki/AnkiPackage';
import type { FieldMapping } from '../anki/fieldMapping';
import { importIntoDeck, type ImportContext, type ImportItem } from '../anki/importDeck';
import { groupBy, importGroups, type ImportGroup } from '../anki/importGroups';
import type { Note } from '../cards/Note';
import { canEdit, type Deck } from '../decks/Deck';
import { createOriginalDeck } from '../decks/deckFactory';
import type { Clock } from '../shared/clock';
import type { DeckId, IdGenerator, NoteId, UserId } from '../shared/ids';
import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';

export interface ImportAnkiInput {
  pkg: AnkiPackage;
  /** Campos escolhidos para cada tipo de nota. */
  mappings: ReadonlyMap<number, FieldMapping>;
  userId: UserId;
}

export interface ImportAnkiResult {
  decks: Deck[];
  added: number;
  /** Notas que já estavam no app (mesmo GUID): só conteúdo mais novo e progresso são trazidos. */
  matched: number;
}

const NO_FIELDS = { expression: '', reading: '', meaning: '', extra: {} };

/** Traz os decks de um `.apkg` com o progresso. Repetir a importação não duplica nada. */
export class ImportAnkiPackage {
  constructor(private readonly deps: { unitOfWork: UnitOfWork; ids: IdGenerator; clock: Clock }) {}

  execute(input: ImportAnkiInput): Promise<ImportAnkiResult> {
    const { ids, clock, unitOfWork } = this.deps;
    const context: ImportContext = { ...input, now: clock.now(), nextId: () => ids.next() };
    return unitOfWork.run(async (tx) => {
      const result: ImportAnkiResult = { decks: [], added: 0, matched: 0 };
      for (const group of importGroups(input.pkg)) {
        const items = await this.importGroup(tx, group, input.userId, context, result);
        result.added += items.filter((i) => i.isNew).length;
        result.matched += items.filter((i) => !i.isNew).length;
      }
      return result;
    });
  }

  private async importGroup(
    tx: TransactionalRepositories,
    group: ImportGroup,
    userId: UserId,
    context: ImportContext,
    result: ImportAnkiResult,
  ): Promise<ImportItem[]> {
    const found = await tx.notes.findByGuids(group.notes.map((n) => n.note.guid));
    const known = new Map(found.map((n) => [n.guid, n]));
    const decks = new Map((await tx.decks.findAll()).map((d) => [d.id, d]));
    const hasNew = group.notes.some((n) => !known.has(n.note.guid));
    const home = found.map((n) => decks.get(n.deckId)).find((d) => d && canEdit(d, userId)) ?? this.newDeck(group, userId);
    if (hasNew) decks.set(home.id, home);

    const items = group.notes.map((source): ImportItem => {
      const note = known.get(source.note.guid);
      return { source, note: note ?? this.newNote(source.note.guid, home.id), isNew: !note };
    });
    for (const [deckId, own] of groupBy(items, (i) => i.note.deckId)) {
      const deck = decks.get(deckId);
      if (!deck) continue;
      await importIntoDeck(tx, deck, own, context);
      if (!result.decks.some((d) => d.id === deck.id)) result.decks.push(deck);
    }
    return items;
  }

  private newDeck({ title }: ImportGroup, ownerId: UserId): Deck {
    return createOriginalDeck({
      id: this.deps.ids.next() as DeckId,
      ownerId,
      title,
      description: 'Importado do Anki.',
      category: 'vocabulary',
      tags: ['anki'],
      origin: { kind: 'imported' },
      now: this.deps.clock.now(),
    });
  }

  private newNote(guid: string, deckId: DeckId): Note {
    return { id: this.deps.ids.next() as NoteId, deckId, guid, fields: NO_FIELDS, tags: [] };
  }
}
