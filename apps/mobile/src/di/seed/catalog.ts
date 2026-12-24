import type { DeckPackage } from '@hitaru/core';
import { officialPackage, type SeedDeck } from './buildDeck';
import { CONTENT } from './content';
import { KANA_ENTRIES } from './kana';
import { SENTENCE_ENTRIES } from './sentences';

/** Do primeiro kana ao N4. */
const COURSE: SeedDeck[] = [
  {
    id: 'official-kana', title: 'Hiragana e Katakana', description: 'Os dois silabários básicos',
    category: 'kana', tags: ['kana', 'iniciante'], entries: KANA_ENTRIES,
  },
  {
    // O id é do tempo em que o deck era uma amostra do "Core 2k".
    id: 'official-core-2k', title: 'Vocabulário N5', description: 'As palavras do dia a dia para começar',
    category: 'vocabulary', tags: ['jlpt', 'n5', 'palavras', 'iniciante'], version: 2, entries: CONTENT.vocabularyN5,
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
    category: 'grammar', tags: ['jlpt', 'n5', 'frases'], templates: ['recognition', 'building'], entries: SENTENCE_ENTRIES,
  },
  {
    id: 'official-vocabulary-n4', title: 'Vocabulário N4', description: 'Para acompanhar conversas e textos simples',
    category: 'vocabulary', tags: ['jlpt', 'n4', 'palavras'], entries: CONTENT.vocabularyN4,
  },
  {
    id: 'official-kanji-n4', title: 'Kanji JLPT N4', description: 'O segundo passo: leitura e significado',
    category: 'kanji', tags: ['jlpt', 'n4'], entries: CONTENT.kanjiN4,
  },
  {
    id: 'official-grammar-n4', title: 'Gramática N4', description: 'Padrões com frases de exemplo',
    category: 'grammar', tags: ['jlpt', 'n4'], version: 2, entries: CONTENT.grammarN4,
  },
];

const theme = (name: string, title: string, description: string, tags: string[], entries: SeedDeck['entries']): SeedDeck => ({
  id: `official-theme-${name}`, title, description, category: 'vocabulary', tags: ['tema', 'temas', 'frases', ...tags], entries,
});

/** Palavras de um assunto, cada uma numa frase original no estilo dele. */
const THEMES: SeedDeck[] = [
  theme('anime', 'Japonês de anime e mangá', 'Falas informais e dramáticas', ['anime', 'mangá'], CONTENT.anime),
  theme('travel', 'Viajar ao Japão', 'Do aeroporto ao hotel, com frases prontas', ['viagem', 'turismo'], CONTENT.travel),
  theme('talk', 'Conversar no dia a dia', 'O que se diz entre amigos', ['conversa', 'amigos'], CONTENT.talk),
  theme('work', 'Japonês no trabalho', 'Reuniões, prazos e e-mails', ['trabalho', 'negócios'], CONTENT.work),
  theme('food', 'Comida e restaurante', 'Pedir, provar e cozinhar', ['comida', 'restaurante'], CONTENT.food),
  theme('games', 'Japonês de jogos', 'Menus, batalhas e aventuras', ['jogos', 'games'], CONTENT.games),
  theme('music', 'Japonês de música', 'Shows, instrumentos e palavras de canção', ['música'], CONTENT.music),
];

/** Decks oficiais que vêm no app; os da comunidade chegam do servidor. */
export const seedCatalog = (): DeckPackage[] => [...COURSE, ...THEMES].map(officialPackage);
