import type { Card, CardTemplate } from '../cards/Card';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { DeckRepository } from '../decks/DeckRepository';
import type { Comprehension, ImmersionEntry, ImmersionKind } from '../immersion/ImmersionEntry';
import { MASTERED_INTERVAL_DAYS } from '../progress/DeckOverview';

export interface LibraryDeps {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
}

export const isMastered = (srs: Card['srs']) =>
  srs.phase === 'review' && srs.scheduledDays >= MASTERED_INTERVAL_DAYS;

export const kanjiIn = (text: string): string[] => text.match(/\p{Script=Han}/gu) ?? [];

/** Para cada deck, as notas que têm algum card aprovado por `test`. */
export async function notesWhere(deps: LibraryDeps, test: (card: Card) => boolean) {
  const decks = await deps.decks.findAll();
  return Promise.all(
    decks.map(async (deck) => {
      const [cards, notes] = await Promise.all([deps.cards.findByDeck(deck.id), deps.notes.findByDeck(deck.id)]);
      const ids = new Set(cards.filter(test).map((c) => c.noteId));
      return { category: deck.category, notes: notes.filter((n) => ids.has(n.id)) };
    }),
  );
}

/** Itens distintos dominados naquele modo de estudo. */
export async function masteredCounts(deps: LibraryDeps, template: CardTemplate) {
  const groups = await notesWhere(deps, (c) => c.template === template && isMastered(c.srs));
  const distinct = (category: string, parts: (note: Note) => string[]) =>
    new Set(groups.filter((g) => g.category === category).flatMap((g) => g.notes.flatMap(parts))).size;
  const expression = (note: Note) => [note.fields.expression];
  return {
    vocabulary: distinct('vocabulary', expression),
    kanji: distinct('kanji', (note) => kanjiIn(note.fields.expression)),
    grammar: distinct('grammar', expression),
  };
}

const WEIGHT: Record<Comprehension, number> = { most: 1, some: 0.6, little: 0.3 };
const UNRATED_WEIGHT = WEIGHT.some;

const READING: ImmersionKind[] = ['manga', 'book'];
const LISTENING: ImmersionKind[] = ['anime', 'series', 'video', 'live', 'audio'];
/** Quem participa do chat também lê, só que não o tempo todo: referência aproximada. */
const CHAT_READING_SHARE = 0.25;

/** Horas de imersão ponderadas pelo quanto a pessoa entendeu. */
export function immersionHours(entries: ImmersionEntry[]) {
  const weighted = (e: ImmersionEntry) => e.minutes * (e.comprehension ? WEIGHT[e.comprehension] : UNRATED_WEIGHT);
  const hours = (test: (e: ImmersionEntry) => boolean) =>
    entries.filter(test).reduce((sum, e) => sum + weighted(e), 0) / 60;
  return {
    reading: hours((e) => READING.includes(e.kind)) + hours((e) => e.joinedChat) * CHAT_READING_SHARE,
    listening: hours((e) => LISTENING.includes(e.kind)),
  };
}
