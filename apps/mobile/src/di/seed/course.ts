import type { SeedDeck } from './buildDeck';
import { CONTENT } from './content';
import { KANA_ENTRIES } from './kana';
import { SENTENCES_N5 } from './sentences';

/** Do primeiro kana ao N4. */
export const COURSE: SeedDeck[] = [
  {
    id: 'official-kana', title: 'Hiragana e Katakana', description: 'Os dois silabários básicos',
    category: 'kana', tags: ['kana', 'iniciante'], entries: KANA_ENTRIES,
  },
  {
    // O id é do tempo em que o deck era uma amostra do "Core 2k".
    id: 'official-core-2k', title: 'Vocabulário N5', description: 'As palavras do dia a dia para começar',
    category: 'vocabulary', tags: ['jlpt', 'n5', 'palavras', 'iniciante'], version: 3, spreadAfter: 20,
    entries: CONTENT.vocabularyN5,
  },
  {
    id: 'official-kanji-n5', title: 'Kanji JLPT N5', description: 'Primeiros kanji: leitura e significado',
    category: 'kanji', tags: ['jlpt', 'n5'], version: 2, entries: CONTENT.kanjiN5,
  },
  {
    id: 'official-grammar-n5', title: 'Gramática N5', description: 'Partículas e formas básicas, com exemplos',
    category: 'grammar', tags: ['jlpt', 'n5'], entries: CONTENT.grammarN5,
  },
  {
    id: 'official-sentences-n5', title: 'Frases do dia a dia N5', description: 'Partículas e ordem das palavras, montando frases',
    category: 'grammar', tags: ['jlpt', 'n5', 'frases'], templates: ['recognition', 'building'], entries: SENTENCES_N5,
  },
  {
    id: 'official-vocabulary-n4', title: 'Vocabulário N4', description: 'Para acompanhar conversas e textos simples',
    category: 'vocabulary', tags: ['jlpt', 'n4', 'palavras'], version: 2, spreadAfter: 0, entries: CONTENT.vocabularyN4,
  },
  {
    id: 'official-kanji-n4', title: 'Kanji JLPT N4', description: 'O segundo passo: leitura e significado',
    category: 'kanji', tags: ['jlpt', 'n4'], entries: CONTENT.kanjiN4,
  },
  {
    id: 'official-grammar-n4', title: 'Gramática N4', description: 'Padrões com frases de exemplo',
    category: 'grammar', tags: ['jlpt', 'n4'], version: 3, entries: CONTENT.grammarN4,
  },
];
