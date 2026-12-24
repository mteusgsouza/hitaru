import type { SeedEntry } from './buildDeck';
import grammarN4 from './data/grammar-n4.json';
import grammarN5 from './data/grammar-n5.json';
import kanjiN4 from './data/kanji-n4.json';
import kanjiN5 from './data/kanji-n5.json';
import anime from './data/theme-anime.json';
import food from './data/theme-food.json';
import games from './data/theme-games.json';
import music from './data/theme-music.json';
import talk from './data/theme-talk.json';
import travel from './data/theme-travel.json';
import work from './data/theme-work.json';
import vocabularyN4 from './data/vocabulary-n4.json';
import vocabularyN5 from './data/vocabulary-n5.json';

/** Cada linha: [expressão, leitura, significado, frase de exemplo original?, tradução?]. */
const toEntries = (rows: string[][]): SeedEntry[] =>
  rows.map(([expression = '', reading = '', meaning = '', example, translation = '']): SeedEntry => ({
    expression,
    reading,
    meaning,
    extra: example ? { example, translation } : {},
  }));

/**
 * Os arquivos de `data/` só crescem pelo fim: a posição é o id da nota no aparelho de quem já estuda.
 * Ao mudar um deles, some 1 à `version` do deck em `catalog.ts`. Origem das listas: `NOTICE.md`.
 */
export const CONTENT = {
  kanjiN5: toEntries(kanjiN5),
  kanjiN4: toEntries(kanjiN4),
  vocabularyN5: toEntries(vocabularyN5),
  vocabularyN4: toEntries(vocabularyN4),
  grammarN5: toEntries(grammarN5),
  grammarN4: toEntries(grammarN4),
  anime: toEntries(anime),
  travel: toEntries(travel),
  work: toEntries(work),
  talk: toEntries(talk),
  food: toEntries(food),
  games: toEntries(games),
  music: toEntries(music),
};
