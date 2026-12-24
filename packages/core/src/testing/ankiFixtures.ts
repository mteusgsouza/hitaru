import type { AnkiCard, AnkiNoteType, AnkiPackage, AnkiReview } from '../anki/AnkiPackage';
import { ankiDay } from '../anki/days';

const DAY_MS = 86_400_000;
export const ANKI_NOW = new Date(2026, 11, 20, 10, 0);
const daysAgo = (days: number) => ANKI_NOW.getTime() - days * DAY_MS;

export function anAnkiCard(overrides: Partial<AnkiCard> = {}): AnkiCard {
  return {
    id: 2001, noteId: 1001, deckId: 501, ord: 0, mod: 1_700_000_000, type: 0, queue: 0, due: 1, ivl: 0,
    factor: 0, reps: 0, lapses: 0, left: 0, flags: 0, data: '', ...overrides,
  };
}

export function anAnkiReview(overrides: Partial<AnkiReview> = {}): AnkiReview {
  return { id: daysAgo(6), cardId: 2001, ease: 3, ivl: 12, lastIvl: 4, factor: 2500, time: 5000, type: 1, ...overrides };
}

/** Tipo de nota com três modelos: o terceiro (só áudio) não tem modo equivalente no app. */
export const vocabType: AnkiNoteType = {
  id: 301,
  name: 'Vocabulário',
  cloze: false,
  fields: ['Ordem', 'Palavra', 'Kana', 'Significado', 'Áudio'],
  templates: [
    { name: 'Ler', front: '{{Palavra}}', back: '{{FrontSide}}{{Significado}}' },
    { name: 'Produzir', front: '{{Significado}}', back: '{{furigana:Palavra}}' },
    { name: 'Ouvir', front: '{{Áudio}}', back: '{{Palavra}}' },
  ],
  css: '.card{}',
};

/** Duas palavras: a primeira em revisão há tempos (com FSRS), a segunda só com cards novos. */
export function anAnkiPackage(): AnkiPackage {
  const note = { noteTypeId: vocabType.id, mod: 1_700_000_000, tags: ['n5'] };
  const reviewCard = anAnkiCard({
    type: 2, queue: 2, due: ankiDay(ANKI_NOW) + 6, ivl: 12, factor: 2350, reps: 3, lapses: 1,
    data: '{"pos":7,"s":14.5,"d":6.2,"dr":0.9}',
  });
  return {
    decks: [{ id: 501, name: 'Japonês::Palavras' }],
    noteTypes: [vocabType],
    notes: [
      { ...note, id: 1001, guid: 'aB3$x', fields: ['1', '<b>食[た]べる</b>', 'たべる', 'comer &amp; beber', '[sound:a.mp3]'] },
      { ...note, id: 1002, guid: 'Zz#9', fields: ['2', '水', 'みず', 'água', '[sound:b.mp3]'] },
    ],
    cards: [
      reviewCard,
      anAnkiCard({ id: 2002, ord: 1 }),
      anAnkiCard({ id: 2003, ord: 2, type: 2, queue: 2, due: ankiDay(ANKI_NOW), ivl: 3, factor: 2500, reps: 1 }),
      anAnkiCard({ id: 2004, noteId: 1002, due: 2 }),
      anAnkiCard({ id: 2005, noteId: 1002, ord: 1, due: 2, queue: -1 }),
    ],
    reviews: [
      anAnkiReview({ id: daysAgo(10), type: 0, ivl: 4, lastIvl: -600 }),
      anAnkiReview(),
      anAnkiReview({ id: daysAgo(3), cardId: 2003, ivl: 3 }),
    ],
    mediaCount: 2,
  };
}
