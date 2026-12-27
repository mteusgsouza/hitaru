import type { DeckPackage, RelatedWord } from '@hitaru/core';
import { officialPackage } from './buildDeck';
import { COURSE } from './course';
import extraWords from './data/dictionary-words.json';
import { RELATIONS } from './relations';
import { THEMES } from './themes';
import { VARIATIONS } from './variations';

/** Decks oficiais que vêm no app; os da comunidade chegam do servidor. */
export const seedCatalog = (): DeckPackage[] => [...COURSE, ...VARIATIONS, ...RELATIONS, ...THEMES].map(officialPackage);

/** Palavras comuns que não estão em nenhum deck: só o dicionário as usa. */
export const dictionaryWords: RelatedWord[] = extraWords.map(([expression = '', reading = '', meaning = '']) => ({ expression, reading, meaning }));
