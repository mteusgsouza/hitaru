import type { DeckPackage } from '@hitaru/core';
import { officialPackage } from './buildDeck';
import { COURSE } from './course';
import { THEMES } from './themes';
import { VARIATIONS } from './variations';

/** Decks oficiais que vêm no app; os da comunidade chegam do servidor. */
export const seedCatalog = (): DeckPackage[] => [...COURSE, ...VARIATIONS, ...THEMES].map(officialPackage);
