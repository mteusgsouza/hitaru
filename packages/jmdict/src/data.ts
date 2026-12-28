import type { KnownWord } from '@hitaru/core';
import rows from './data/words.json';

/** Uma linha dos dados: palavra, leitura (vazia quando é igual), significado e outras grafias. */
const toWord = ([expression = '', reading = '', meaning = '', ...forms]: string[]): KnownWord => ({
  expression, reading: reading || expression, meaning, forms, common: true,
});

/** As palavras comuns do JMdict, da mais para a menos usada. São muitas: no app, só por `jmdictWords`. */
export const words: readonly KnownWord[] = rows.map(toWord);
