import { exportDeck } from '../anki/exportDeck';
import { inBatches } from '../anki/importDeck';
import type { AnkiPackageCodec } from '../anki/ports';
import type { Clock } from '../shared/clock';
import { DomainError, NotFoundError } from '../shared/errors';
import type { DeckId } from '../shared/ids';
import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';

export interface ExportAnkiResult {
  name: string;
  bytes: Uint8Array;
  cardCount: number;
  /** Cards de modos que o tipo de nota original não tem: continuam só no app. */
  skipped: number;
}

const fileName = (title: string) => `${title.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'deck'}.apkg`;

/** Gera o `.apkg` de um deck, com o progresso. */
export class ExportAnkiDeck {
  constructor(private readonly deps: { unitOfWork: UnitOfWork; ankiCodec: AnkiPackageCodec; clock: Clock }) {}

  async execute(deckId: DeckId): Promise<ExportAnkiResult> {
    const { title, pkg, skipped } = await this.deps.unitOfWork.run((tx) => this.build(tx, deckId));
    if (pkg.cards.length === 0) throw new DomainError('empty_deck', 'Este deck não tem cards para exportar.');
    const bytes = await this.deps.ankiCodec.write(pkg);
    return { name: fileName(title), bytes, cardCount: pkg.cards.length, skipped };
  }

  private async build(tx: TransactionalRepositories, deckId: DeckId) {
    const deck = await tx.decks.findById(deckId);
    if (!deck) throw new NotFoundError('Deck', deckId);
    const result = exportDeck({
      deck,
      notes: await tx.notes.findByDeck(deckId),
      cards: await tx.cards.findByDeck(deckId),
      logs: await tx.reviewLogs.findByDeck(deckId),
      source: await tx.anki.findSource(deckId),
      noteLinks: await tx.anki.findNotes(deckId),
      cardLinks: await tx.anki.findCards(deckId),
      now: this.deps.clock.now(),
    });
    await tx.anki.saveSource(result.source);
    await inBatches(result.noteLinks, (batch) => tx.anki.saveNotes(batch));
    await inBatches(result.cardLinks, (batch) => tx.anki.saveCards(batch));
    return { title: deck.title, ...result };
  }
}
