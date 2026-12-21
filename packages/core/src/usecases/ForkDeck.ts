import type { Card } from '../cards/Card';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { Deck } from '../decks/Deck';
import { forkOf } from '../decks/deckFactory';
import type { DeckRepository } from '../decks/DeckRepository';
import type { Clock } from '../shared/clock';
import { NotFoundError } from '../shared/errors';
import type { CardId, DeckId, IdGenerator, NoteId, UserId } from '../shared/ids';
import { newSrsState } from '../review/SrsState';

export interface ForkDeckDeps {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  ids: IdGenerator;
  clock: Clock;
}

export interface ForkDeckInput {
  sourceDeckId: DeckId;
  userId: UserId;
  /** Mantém o progresso já feito no deck original (padrão: sim). */
  keepProgress?: boolean;
}

/** "Criar minha versão": copia um deck para o usuário editar livremente. */
export class ForkDeck {
  constructor(private readonly deps: ForkDeckDeps) {}

  async execute({ sourceDeckId, userId, keepProgress = true }: ForkDeckInput): Promise<Deck> {
    const source = await this.deps.decks.findById(sourceDeckId);
    if (!source) throw new NotFoundError('Deck', sourceDeckId);

    const now = this.deps.clock.now();
    const fork = forkOf(source, this.nextId<DeckId>(), userId, now);
    const noteIdMap = new Map<NoteId, NoteId>();

    const notes = (await this.deps.notes.findByDeck(source.id)).map((n) => this.copyNote(n, fork.id, noteIdMap));
    const cards = (await this.deps.cards.findByDeck(source.id)).map((c): Card => ({
      ...c,
      id: this.nextId<CardId>(),
      deckId: fork.id,
      noteId: noteIdMap.get(c.noteId) ?? c.noteId,
      srs: keepProgress ? c.srs : newSrsState(now),
    }));

    await this.deps.decks.save(fork);
    await this.deps.notes.saveMany(notes);
    await this.deps.cards.saveMany(cards);
    return fork;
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
