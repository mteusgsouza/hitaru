import { cardIdOf, type Card, type CardTemplate } from '../cards/Card';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { CatalogGateway } from '../catalog/CatalogGateway';
import type { Deck } from '../decks/Deck';
import { forkOf } from '../decks/deckFactory';
import type { DeckRepository } from '../decks/DeckRepository';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import type { Clock } from '../shared/clock';
import type { DeckId, IdGenerator, NoteId, UserId } from '../shared/ids';
import { newSrsState } from '../review/SrsState';
import type { UnitOfWork } from '../shared/UnitOfWork';
import { buildCards } from './buildCards';

export interface ForkDeckDeps {
  catalog: CatalogGateway;
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  unitOfWork: UnitOfWork;
  handwriting: HandwritingLibrary;
  ids: IdGenerator;
  clock: Clock;
}

export interface ForkDeckInput {
  sourceDeckId: DeckId;
  userId: UserId;
  /** Mantém o progresso já feito no deck original (padrão: sim). */
  keepProgress?: boolean;
  /** Modos de estudo, quando o deck vem direto do catálogo. */
  templates?: CardTemplate[];
}

/** "Criar minha versão": copia um deck para o usuário editar livremente. */
export class ForkDeck {
  constructor(private readonly deps: ForkDeckDeps) {}

  async execute({ sourceDeckId, userId, keepProgress = true, templates }: ForkDeckInput): Promise<Deck> {
    const now = this.deps.clock.now();
    const { deck: source, ...content } = await this.load(sourceDeckId, now, templates);
    const fork = forkOf(source, this.nextId<DeckId>(), userId, now);
    const noteIdMap = new Map<NoteId, NoteId>();

    const notes = content.notes.map((n) => this.copyNote(n, fork.id, noteIdMap));
    const cards = content.cards.map((c): Card => {
      const noteId = noteIdMap.get(c.noteId) ?? c.noteId;
      const srs = keepProgress ? c.srs : newSrsState(now);
      return { ...c, id: cardIdOf(noteId, c.template), deckId: fork.id, noteId, srs };
    });

    await this.deps.unitOfWork.run(async (repositories) => {
      await repositories.decks.save(fork);
      await repositories.notes.saveMany(notes);
      await repositories.cards.saveMany(cards);
    });
    return fork;
  }

  /** Deck do dispositivo ou, se ainda não foi adicionado, direto do catálogo (sem duplicar o original). */
  private async load(id: DeckId, now: Date, templates?: CardTemplate[]) {
    const deck = await this.deps.decks.findById(id);
    if (deck) {
      const [notes, cards] = await Promise.all([this.deps.notes.findByDeck(id), this.deps.cards.findByDeck(id)]);
      return { deck, notes, cards };
    }
    const pkg = await this.deps.catalog.download(id);
    const cards = buildCards(pkg.notes, templates ?? pkg.templates, this.deps.handwriting, now);
    return { deck: pkg.deck, notes: pkg.notes, cards };
  }

  private copyNote(note: Note, deckId: DeckId, idMap: Map<NoteId, NoteId>): Note {
    const id = this.nextId<NoteId>();
    idMap.set(note.id, id);
    return { ...note, id, deckId, guid: this.deps.ids.next(), sourceNoteId: note.id, tags: [...note.tags] };
  }

  private nextId<T extends string>(): T {
    return this.deps.ids.next() as T;
  }
}
