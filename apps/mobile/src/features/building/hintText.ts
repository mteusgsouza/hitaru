import type { SentenceHint } from '@hitaru/core';

export function hintText(hint: SentenceHint): string {
  if (hint.kind === 'missing') return `Faltam peças: a próxima é ${hint.expected}.`;
  if (hint.kind === 'extra') return `Sobrou uma peça no final: ${hint.got}.`;
  return `Peça ${hint.position + 1}: use ${hint.expected} em vez de ${hint.got}.`;
}
