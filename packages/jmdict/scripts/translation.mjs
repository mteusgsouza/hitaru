import { createHash } from 'node:crypto';

const MAX_SENSES = 4;
const MAX_GLOSSES = 5;
const MAX_LENGTH = 130;

const clean = (text) => text.replace(/[|\n]/g, ' ');

const senseOf = ({ parts, about, glosses }) => {
  const kind = [parts.slice(0, 2).join(','), ...about.filter((code) => code !== 'uk')].join(' ');
  return `${kind}: ${glosses.slice(0, MAX_GLOSSES).map(clean).join(', ')}`;
};

/** O que o tradutor lê: "palavra|leitura|classe: sentidos ; classe: outro sentido". */
export const lineOf = ({ expression, reading, senses }) =>
  [clean(expression), reading === expression ? '' : reading, senses.slice(0, MAX_SENSES).map(senseOf).join(' ; ')].join('|');

/** Muda quando a palavra ou os sentidos em inglês mudam: é preciso traduzir de novo. */
export const hashOf = (line) => createHash('sha1').update(line).digest('hex').slice(0, 8);

/** O que há de errado numa tradução; null = nada. */
export function problemOf(meaning) {
  if (!meaning || meaning !== meaning.trim()) return 'vazia ou com espaço sobrando';
  if (/[ぁ-ヿ一-鿿]/.test(meaning)) return 'tem japonês';
  if (/[/|"“”]|\.$/.test(meaning)) return 'tem barra, aspas ou ponto final';
  if (meaning.replace(/\([^)]*\)/g, '').split(/[,;]/).some((sense) => !sense.trim())) return 'tem item vazio ou só parêntese';
  if (meaning.split('(').length !== meaning.split(')').length) return 'tem parêntese aberto';
  return meaning.length > MAX_LENGTH ? 'é longa demais' : null;
}
