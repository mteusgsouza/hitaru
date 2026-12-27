import { RELATION_FIELDS, wordsToText, type RelatedWord, type Relation } from '@hitaru/core';
import type { SeedDeck, SeedEntry } from './buildDeck';
import antonymsN4 from './data/antonyms-n4.json';
import antonymsN5 from './data/antonyms-n5.json';
import relationWords from './data/relation-words.json';
import synonymsN4 from './data/synonyms-n4.json';
import synonymsN5 from './data/synonyms-n5.json';
import vocabularyN4 from './data/vocabulary-n4.json';
import vocabularyN5 from './data/vocabulary-n5.json';
import wordPairs from './data/word-pairs.json';

/** Acha a leitura e o significado de uma palavra; a primeira lista que a tem vale. */
type Lookup = (expression: string) => RelatedWord;

function lookupIn(...lists: string[][][]): Lookup {
  const words = new Map<string, RelatedWord>();
  for (const [expression = '', reading = '', meaning = ''] of lists.flat()) {
    if (!words.has(expression)) words.set(expression, { expression, reading, meaning });
  }
  return (expression) => {
    const word = words.get(expression);
    if (!word) throw new Error(`Falta "${expression}" em relation-words.json.`);
    return word;
  };
}

// 開く se lê あく no N5 e ひらく no N4: cada deck procura primeiro no próprio nível.
const n5 = lookupIn(relationWords, vocabularyN5, vocabularyN4);
const n4 = lookupIn(relationWords, vocabularyN4, vocabularyN5);

interface Question {
  relation: Relation;
  right: string;
  wrong: string;
  tip: string;
}

function toExtra({ relation, right, wrong, tip }: Question, find: Lookup): Record<string, string> {
  const words = (list: string) => wordsToText(list.split(' ').map(find));
  return {
    [RELATION_FIELDS.relation]: relation,
    [RELATION_FIELDS.right]: words(right),
    [RELATION_FIELDS.wrong]: words(wrong),
    ...(tip ? { [RELATION_FIELDS.tip]: tip } : {}),
  };
}

/** Cada linha: [palavra, certas, erradas, dica]. As palavras são separadas por espaço. */
const toRelated = (relation: Relation, rows: string[][], find: Lookup): SeedEntry[] =>
  rows.map(([expression = '', right = '', wrong = '', tip = '']) => ({
    ...find(expression), extra: toExtra({ relation, right, wrong, tip }, find),
  }));

/** Cada linha: [expressão, leitura, significado, frase com a lacuna, certas, erradas, dica]. */
const toPairs = (rows: string[][]): SeedEntry[] =>
  rows.map(([expression = '', reading = '', meaning = '', prompt = '', right = '', wrong = '', tip = '']) => ({
    expression, reading, meaning, extra: { ...toExtra({ relation: 'pair', right, wrong, tip }, n5), [RELATION_FIELDS.prompt]: prompt },
  }));

const deck = (name: string, title: string, description: string, tags: string[], entries: SeedEntry[]): SeedDeck => ({
  id: `official-${name}`, title, description, category: 'vocabulary', tags: ['relacionar', ...tags], templates: ['relating'], entries,
});

/** Escolher as palavras que combinam: mesmo sentido, sentido oposto ou o uso juntas. */
export const RELATIONS: SeedDeck[] = [
  deck('synonyms-n5', 'Sinônimos N5', 'Outro jeito de dizer a mesma coisa', ['jlpt', 'n5', 'sinônimos'], toRelated('synonym', synonymsN5, n5)),
  deck('antonyms-n5', 'Antônimos N5', 'O contrário de cada palavra', ['jlpt', 'n5', 'antônimos', 'opostos'], toRelated('antonym', antonymsN5, n5)),
  deck('synonyms-n4', 'Sinônimos N4', 'Do informal ao respeitoso, com a diferença de uso', ['jlpt', 'n4', 'sinônimos', 'keigo'], toRelated('synonym', synonymsN4, n4)),
  deck('antonyms-n4', 'Antônimos N4', 'O contrário de cada palavra, do dia a dia ao abstrato', ['jlpt', 'n4', 'antônimos', 'opostos'], toRelated('antonym', antonymsN4, n4)),
  deck('word-pairs', 'Palavras que andam juntas', 'Guarda-chuva se さす, chapéu se かぶる: o verbo certo de cada palavra', ['combinações', 'verbos'], toPairs(wordPairs)),
];
