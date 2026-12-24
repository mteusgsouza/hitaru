import type { Card } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { Deck } from '../decks/Deck';
import type { ReviewLog } from '../review/ReviewLog';
import type { AnkiCard, AnkiDeck, AnkiNote, AnkiNoteType, AnkiPackage, AnkiReview } from './AnkiPackage';
import { toSeconds } from './days';
import { hitaruFields, hitaruNoteType, isHitaruNoteType, ordOfMode } from './hitaruNoteType';
import { groupBy } from './importGroups';
import { cardLinkId, type AnkiCardLink, type AnkiNoteLink, type AnkiSource } from './links';
import { reviewsFromLogs } from './reviews';
import { ankiFromSrs, changedSince } from './schedule';

export interface ExportInput {
  deck: Deck;
  notes: Note[];
  cards: Card[];
  logs: ReviewLog[];
  source: AnkiSource | null;
  noteLinks: AnkiNoteLink[];
  cardLinks: AnkiCardLink[];
  now: Date;
}

export interface ExportResult {
  pkg: AnkiPackage;
  /** Ids dados agora a notas e cards criados no app: precisam ser os mesmos na próxima vez. */
  source: AnkiSource;
  noteLinks: AnkiNoteLink[];
  cardLinks: AnkiCardLink[];
  /** Cards de modos que o tipo de nota original não tem. */
  skipped: number;
}

/** O Anki usa o relógio como id; aqui, o primeiro número livre a partir de agora. */
function idsFrom(now: Date, used: Iterable<number>): () => number {
  const taken = new Set(used);
  let next = now.getTime();
  return () => {
    while (taken.has(next)) next++;
    return next++;
  };
}

class DeckExport {
  private readonly noteTypes: Map<number, AnkiNoteType>;
  private readonly ownType: AnkiNoteType;
  private readonly home: AnkiDeck;
  private readonly nextId: () => number;
  private readonly linkOfNote: Map<string, AnkiNoteLink>;
  private readonly linkOfCard: Map<string | null, AnkiCardLink>;
  private readonly logs: Map<string, ReviewLog[]>;

  private readonly notes: AnkiNote[] = [];
  private readonly cards: AnkiCard[] = [];
  private readonly reviews: AnkiReview[] = [];
  private readonly newNotes: AnkiNoteLink[] = [];
  private readonly newCards: AnkiCardLink[] = [];
  private skipped = 0;

  constructor(private readonly input: ExportInput) {
    const { source, noteLinks, cardLinks, now, deck, logs } = input;
    const types = source?.noteTypes ?? [];
    this.ownType = types.find(isHitaruNoteType) ?? hitaruNoteType;
    this.noteTypes = new Map([...types, this.ownType].map((t) => [t.id, t]));
    const decks = source?.decks ?? [];
    this.nextId = idsFrom(now, [...decks, ...noteLinks.map((l) => l.note), ...cardLinks.map((l) => l.card)].map((x) => x.id));
    this.home = this.homeDeck(decks) ?? { id: this.nextId(), name: deck.title.replaceAll('::', ' ') };
    this.linkOfNote = new Map(noteLinks.map((l) => [l.id, l]));
    this.linkOfCard = new Map(cardLinks.map((l) => [l.cardId, l]));
    this.logs = groupBy(logs, (l) => l.cardId);
  }

  run(): ExportResult {
    const cards = groupBy(this.input.cards, (c) => c.noteId);
    const kept = groupBy(this.input.cardLinks.filter((l) => l.cardId === null), (l) => l.id.slice(0, l.id.lastIndexOf(':')));
    this.input.notes.forEach((note) => this.addNote(note, cards.get(note.id) ?? [], kept.get(note.id) ?? []));
    return {
      pkg: this.package(),
      source: { id: this.input.deck.id, decks: this.allDecks(), noteTypes: [...this.noteTypes.values()] },
      noteLinks: this.newNotes,
      cardLinks: this.newCards,
      skipped: this.skipped,
    };
  }

  /** O deck mais alto da origem que é usado por este deck. */
  private homeDeck(decks: AnkiDeck[]): AnkiDeck | undefined {
    const used = new Set(this.input.cardLinks.map((l) => l.card.deckId));
    return decks.filter((d) => used.has(d.id)).sort((a, b) => a.name.length - b.name.length)[0];
  }

  private allDecks = () => [...(this.input.source?.decks ?? []).filter((d) => d.id !== this.home.id), this.home];

  private package(): AnkiPackage {
    const [types, decks] = [new Set(this.notes.map((n) => n.noteTypeId)), new Set(this.cards.map((c) => c.deckId))];
    return {
      decks: this.allDecks().filter((d) => decks.has(d.id)),
      noteTypes: [...this.noteTypes.values()].filter((t) => types.has(t.id)),
      notes: this.notes,
      cards: this.cards,
      reviews: this.reviews,
      mediaCount: 0,
    };
  }

  private addNote(note: Note, cards: Card[], kept: AnkiCardLink[]): void {
    const link = this.linkOfNote.get(note.id);
    const type = (link && this.noteTypes.get(link.note.noteTypeId)) ?? this.ownType;
    const ankiNote = this.noteFor(note, cards, type, link);
    this.notes.push(ankiNote);
    if (!link) this.newNotes.push({ id: note.id, deckId: note.deckId, note: ankiNote });
    cards.forEach((card, i) => this.addCard(card, ankiNote, type, i));
    for (const { card, reviews } of kept) this.push(card, reviews);
  }

  /** Notas de outros tipos voltam como vieram; as do app são escritas com o conteúdo atual. */
  private noteFor(note: Note, cards: Card[], type: AnkiNoteType, link?: AnkiNoteLink): AnkiNote {
    if (link && !isHitaruNoteType(type)) return link.note;
    const fields = hitaruFields(note.fields, cards.map((c) => c.template), type);
    if (link && link.note.fields.join('\x1f') === fields.join('\x1f')) return link.note;
    const base = link?.note ?? { id: this.nextId(), guid: note.guid, noteTypeId: type.id };
    return { ...base, mod: toSeconds(this.input.now), tags: note.tags.map((t) => t.replace(/\s+/g, '_')), fields };
  }

  private addCard(card: Card, note: AnkiNote, type: AnkiNoteType, position: number): void {
    const link = this.linkOfCard.get(card.id);
    const logs = this.logs.get(card.id) ?? [];
    if (link) {
      const current = changedSince(link.card, card.srs) ? ankiFromSrs(link.card, card.srs) : link.card;
      return this.push(current, [...link.reviews, ...reviewsFromLogs(logs, link.card.id, link.reviews, card.srs)]);
    }
    const ord = isHitaruNoteType(type) ? ordOfMode(card.template, type) : -1;
    if (ord < 0) {
      this.skipped++;
      return;
    }
    const fresh = this.freshCard(note.id, ord, this.notes.length * 10 + position, card.suspended);
    const created = ankiFromSrs(fresh, card.srs);
    const reviews = reviewsFromLogs(logs, created.id, [], card.srs);
    this.push(created, reviews);
    const id = cardLinkId(card.noteId, ord);
    this.newCards.push({ id, deckId: card.deckId, cardId: card.id, card: created, reviews });
  }

  private freshCard(noteId: number, ord: number, position: number, suspended: boolean): AnkiCard {
    return {
      id: this.nextId(),
      noteId,
      deckId: this.home.id,
      ord,
      mod: toSeconds(this.input.now),
      type: 0,
      queue: suspended ? -1 : 0,
      due: position,
      ivl: 0,
      factor: 0,
      reps: 0,
      lapses: 0,
      left: 0,
      flags: 0,
      data: '',
    };
  }

  private push(card: AnkiCard, reviews: AnkiReview[]): void {
    this.cards.push(card);
    for (const review of reviews) this.reviews.push(review);
  }
}

export const exportDeck = (input: ExportInput): ExportResult => new DeckExport(input).run();
