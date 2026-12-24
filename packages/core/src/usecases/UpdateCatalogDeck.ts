import { groupBy } from '../anki/importGroups';
import { inBatches } from '../anki/importDeck';
import type { Card } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { CatalogReader, DeckPackage } from '../catalog/CatalogGateway';
import { canEdit, type Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import { supportsMode } from '../exercises/studyModes';
import { templatesOf } from '../progress/DeckOverview';
import type { Clock } from '../shared/clock';
import { ForbiddenError, NotFoundError } from '../shared/errors';
import type { DeckId, UserId } from '../shared/ids';
import type { UnitOfWork } from '../shared/UnitOfWork';
import { cardChanges } from './noteCards';

/** Item que o autor tirou do deck: continua no aparelho, com o progresso, mas fora do estudo. */
const RETIRED_TAG = 'hitaru:retirado';

const sameNote = (a: Note, b: Note) => JSON.stringify([a.fields, a.tags, a.guid]) === JSON.stringify([b.fields, b.tags, b.guid]);

export interface UpdateCatalogDeckDeps {
  catalog: CatalogReader;
  decks: DeckRepository;
  unitOfWork: UnitOfWork;
  handwriting: HandwritingLibrary;
  clock: Clock;
}

/** Há versão nova de um deck do catálogo que está no aparelho? */
export class CheckDeckUpdate {
  constructor(private readonly deps: Pick<UpdateCatalogDeckDeps, 'catalog' | 'decks'>) {}

  /** O próprio deck do usuário é a origem, não uma cópia. Sem conexão, não há o que avisar. */
  async execute(deckId: DeckId, userId: UserId): Promise<boolean> {
    const deck = await this.deps.decks.findById(deckId);
    if (!deck || canEdit(deck, userId)) return false;
    const latest = await this.deps.catalog.latestVersion(deckId).catch(() => null);
    return latest !== null && latest > deck.version;
  }
}

/** Traz a versão nova de um deck do catálogo, sem perder o progresso nem os limites escolhidos. */
export class UpdateCatalogDeck {
  constructor(private readonly deps: UpdateCatalogDeckDeps) {}

  async execute(deckId: DeckId, userId: UserId): Promise<Deck> {
    // A rede fica fora da unidade de trabalho.
    const pkg = await this.deps.catalog.download(deckId);
    return this.deps.unitOfWork.run(async (tx) => {
      const current = await tx.decks.findById(deckId);
      if (!current) throw new NotFoundError('Deck', deckId);
      if (canEdit(current, userId)) throw new ForbiddenError('Este deck é seu: a versão daqui é a que vale.');
      if (pkg.deck.version <= current.version) return current;

      const deck: Deck = { ...pkg.deck, limits: current.limits, createdAt: current.createdAt };
      const { notes, cards } = this.merge(pkg, await tx.notes.findByDeck(deckId), await tx.cards.findByDeck(deckId));
      await tx.decks.save(deck);
      await inBatches(notes, (batch) => tx.notes.saveMany(batch));
      await inBatches(cards, (batch) => tx.cards.saveMany(batch));
      return deck;
    });
  }

  private merge(pkg: DeckPackage, local: Note[], localCards: Card[]): { notes: Note[]; cards: Card[] } {
    const { handwriting, clock } = this.deps;
    const now = clock.now();
    const known = new Map(local.map((n) => [n.id, n]));
    const own = groupBy(localCards, (c) => c.noteId);
    const templates = templatesOf(localCards);
    const incoming = pkg.notes.map((note) => ({ ...note, tags: note.tags.filter((t) => t !== RETIRED_TAG) }));

    const cards = incoming.flatMap((note) => {
      const before = known.get(note.id) ?? note;
      const mine = own.get(note.id) ?? [];
      const changes = cardChanges({ before, note, own: mine, templates }, handwriting, now);
      if (!before.tags.includes(RETIRED_TAG)) return changes;
      // O item voltou ao deck: os cards dele saem da suspensão, menos os que o conteúdo não aceita.
      const created = changes.filter((c) => !mine.some((m) => m.id === c.id));
      return [...created, ...mine.map((c) => ({ ...c, suspended: !supportsMode(note, c.template, handwriting) }))];
    });
    const kept = new Set(incoming.map((n) => n.id));
    const retired = local.filter((n) => !kept.has(n.id) && !n.tags.includes(RETIRED_TAG));
    // Só o que mudou é gravado: cada linha salva é uma linha a mais para sincronizar.
    const changed = incoming.filter((n) => !known.has(n.id) || !sameNote(n, known.get(n.id)!));
    return {
      notes: [...changed, ...retired.map((n) => ({ ...n, tags: [...n.tags, RETIRED_TAG] }))],
      cards: [...cards, ...retired.flatMap((n) => own.get(n.id) ?? []).map((c) => ({ ...c, suspended: true }))],
    };
  }
}
