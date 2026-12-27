import { GAP_FIELDS } from '@hitaru/core';
import type { SeedEntry } from './buildDeck';
import calendar from './data/calendar.json';
import counters from './data/counters.json';
import formsAdjectives from './data/forms-adjectives.json';
import formsTe from './data/forms-te.json';
import formsVerbs from './data/forms-verbs.json';
import grammarN4 from './data/grammar-n4.json';
import grammarN5 from './data/grammar-n5.json';
import idioms from './data/idioms.json';
import kanjiLookalikes from './data/kanji-lookalikes.json';
import kanjiN4 from './data/kanji-n4.json';
import kanjiN5 from './data/kanji-n5.json';
import kanjiParts from './data/kanji-parts.json';
import keigo from './data/keigo.json';
import opposites from './data/opposites.json';
import portuguese from './data/portuguese.json';
import proverbs from './data/proverbs.json';
import questions from './data/questions.json';
import anime from './data/theme-anime.json';
import body from './data/theme-body.json';
import family from './data/theme-family.json';
import feelings from './data/theme-feelings.json';
import festivals from './data/theme-festivals.json';
import folklore from './data/theme-folklore.json';
import food from './data/theme-food.json';
import games from './data/theme-games.json';
import home from './data/theme-home.json';
import internet from './data/theme-internet.json';
import music from './data/theme-music.json';
import nature from './data/theme-nature.json';
import shopping from './data/theme-shopping.json';
import signs from './data/theme-signs.json';
import sounds from './data/theme-sounds.json';
import talk from './data/theme-talk.json';
import travel from './data/theme-travel.json';
import work from './data/theme-work.json';
import verbPairs from './data/verb-pairs.json';
import vocabularyN4 from './data/vocabulary-n4.json';
import vocabularyN5 from './data/vocabulary-n5.json';
import wasei from './data/wasei.json';
import wordsHiragana from './data/words-hiragana.json';
import wordsKatakana from './data/words-katakana.json';

/** Cada linha: [expressão, leitura, significado, frase de exemplo original?, tradução?]. */
const toEntries = (rows: string[][]): SeedEntry[] =>
  rows.map(([expression = '', reading = '', meaning = '', example, translation = '']): SeedEntry => ({
    expression,
    reading,
    meaning,
    extra: example ? { example, translation } : {},
  }));

/**
 * As linhas têm mais duas colunas: a frase de exemplo com a lacuna e as alternativas, a certa primeiro. Só o simulado
 * as usa, lendo direto daqui: mudá-las não pede outra `version` do deck.
 */
const toGrammar = (rows: string[][]): SeedEntry[] =>
  toEntries(rows).map((entry, i) => {
    const [prompt = '', options = ''] = rows[i]!.slice(5);
    return { ...entry, extra: { ...entry.extra, [GAP_FIELDS.prompt]: prompt, [GAP_FIELDS.options]: options } };
  });

/** Cada linha: [forma, leitura, palavra de origem, significado, nome da forma, regra]. */
const toForms = (rows: string[][]): SeedEntry[] =>
  rows.map(([expression = '', reading = '', base = '', meaning = '', form = '', rule = '']) => ({
    expression,
    reading,
    meaning: `${form} de ${base} (${meaning})`,
    extra: { example: `${base} → ${expression}`, translation: rule },
  }));

/**
 * Os arquivos de `data/` só crescem pelo fim: a posição é o id da nota no aparelho de quem já estuda.
 * Ao mudar um deles, some 1 à `version` do deck que o usa. Origem das listas: `NOTICE.md`.
 */
export const CONTENT = {
  kanjiN5: toEntries(kanjiN5),
  kanjiN4: toEntries(kanjiN4),
  vocabularyN5: toEntries(vocabularyN5),
  vocabularyN4: toEntries(vocabularyN4),
  grammarN5: toGrammar(grammarN5),
  grammarN4: toGrammar(grammarN4),
  anime: toEntries(anime),
  travel: toEntries(travel),
  work: toEntries(work),
  talk: toEntries(talk),
  food: toEntries(food),
  games: toEntries(games),
  music: toEntries(music),
  calendar: toEntries(calendar),
  counters: toEntries(counters),
  formsAdjectives: toForms(formsAdjectives),
  formsTe: toForms(formsTe),
  formsVerbs: toForms(formsVerbs),
  idioms: toEntries(idioms),
  kanjiLookalikes: toEntries(kanjiLookalikes),
  kanjiParts: toEntries(kanjiParts),
  keigo: toEntries(keigo),
  opposites: toEntries(opposites),
  portuguese: toEntries(portuguese),
  proverbs: toEntries(proverbs),
  questions: toEntries(questions),
  body: toEntries(body),
  family: toEntries(family),
  feelings: toEntries(feelings),
  festivals: toEntries(festivals),
  folklore: toEntries(folklore),
  home: toEntries(home),
  internet: toEntries(internet),
  nature: toEntries(nature),
  shopping: toEntries(shopping),
  signs: toEntries(signs),
  sounds: toEntries(sounds),
  verbPairs: toEntries(verbPairs),
  wasei: toEntries(wasei),
  wordsHiragana: toEntries(wordsHiragana),
  wordsKatakana: toEntries(wordsKatakana),
};
