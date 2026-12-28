import type { WordSource } from '@hitaru/core';

/** As palavras do JMdict. O `import()` deixa os dados fora do pacote inicial do site: só são lidos quando alguém busca. */
export const jmdictWords: WordSource = {
  load: async () => (await import('./data')).words,
};
