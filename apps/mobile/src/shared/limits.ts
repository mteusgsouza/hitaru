/** Tamanhos que o catálogo aceita: um deck escrito no app sempre pode ser publicado. */
export const LIMITS = {
  title: 120,
  description: 1000,
  expression: 500,
  reading: 500,
  meaning: 2000,
  segments: 1000,
  trainingName: 60,
} as const;

/** `maxLength` de um campo. Um texto que já passa do limite (importado, por exemplo) não é cortado ao abrir. */
export const roomFor = (text: string, limit: number) => Math.max(limit, text.length);
