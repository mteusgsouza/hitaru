import { noteOfLink, type AnkiCardLink, type AnkiLinkRepository, type AnkiNoteLink, type AnkiSource } from '../anki/links';
import type { DeckId, NoteId } from '../shared/ids';
import { Store } from './Store';

export class InMemoryAnkiLinkRepository implements AnkiLinkRepository {
  readonly sources = new Store<AnkiSource>();
  readonly notes = new Store<AnkiNoteLink>();
  readonly cards = new Store<AnkiCardLink>();
  findSource = (deckId: DeckId) => this.sources.get(deckId);
  findNotes = async (deckId: DeckId) => this.notes.where((n) => n.deckId === deckId);
  findCards = async (deckId: DeckId) => this.cards.where((c) => c.deckId === deckId);
  saveSource = (source: AnkiSource) => this.sources.put(source);
  saveNotes = (links: AnkiNoteLink[]) => this.notes.putMany(links);
  saveCards = (links: AnkiCardLink[]) => this.cards.putMany(links);
  deleteNotes = async (deckId: DeckId, ids: NoteId[]) => {
    await this.notes.removeMany(ids);
    const gone = (await this.findCards(deckId)).filter((c) => ids.includes(noteOfLink(c.id)));
    await this.cards.removeMany(gone.map((c) => c.id));
  };
  deleteSource = (deckId: DeckId) => this.sources.remove(deckId);
}
