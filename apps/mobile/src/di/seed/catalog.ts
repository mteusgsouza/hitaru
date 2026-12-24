import type { DeckPackage } from '@hitaru/core';
import { officialPackage } from './buildDeck';
import { GRAMMAR_ENTRIES, KANJI_ENTRIES, VOCABULARY_ENTRIES } from './content';
import { KANA_ENTRIES } from './kana';
import { SENTENCE_ENTRIES } from './sentences';

/** Decks oficiais que vêm no app; os da comunidade chegam do servidor. */
export function seedCatalog(): DeckPackage[] {
  return [
    officialPackage({
      id: 'official-kana',
      title: 'Hiragana e Katakana',
      description: 'Os dois silabários básicos',
      category: 'kana',
      tags: ['kana', 'iniciante'],
      entries: KANA_ENTRIES,
    }),
    officialPackage({
      id: 'official-kanji-n5',
      title: 'Kanji JLPT N5',
      description: 'Primeiros kanji: leitura e significado',
      category: 'kanji',
      tags: ['jlpt', 'n5'],
      entries: KANJI_ENTRIES,
    }),
    officialPackage({
      id: 'official-core-2k',
      title: 'Vocabulário Core 2k',
      description: 'Palavras do dia a dia com frases de exemplo',
      category: 'vocabulary',
      tags: ['core', 'palavras', 'n5'],
      entries: VOCABULARY_ENTRIES,
    }),
    officialPackage({
      id: 'official-sentences-n5',
      title: 'Frases do dia a dia N5',
      description: 'Partículas e ordem das palavras, montando frases',
      category: 'grammar',
      tags: ['jlpt', 'n5', 'frases'],
      templates: ['recognition', 'building'],
      entries: SENTENCE_ENTRIES,
    }),
    officialPackage({
      id: 'official-grammar-n4',
      title: 'Gramática N4',
      description: 'Padrões com frases de exemplo',
      category: 'grammar',
      tags: ['jlpt', 'n4'],
      entries: GRAMMAR_ENTRIES,
    }),
  ];
}
