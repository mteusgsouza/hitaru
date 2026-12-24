import type { AnkiCardLink, AnkiLinkRepository, AnkiNoteLink, AnkiSource } from '../anki/links';
import type { DeckId } from '../shared/ids';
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
}
