import { bareSensesOf } from '../dictionary/searchKeys';
import { sharedStart } from '../shared/sharedStart';
import { shuffle } from '../shared/shuffle';

export const OPTIONS = 4;

/** Uma alternativa possível e a palavra ou frase de onde ela vem. */
export interface Choice {
  source: string;
  option: string;
  /** O que se ouve, nas questões de audição. */
  sound?: string;
}

const sharedEnd = (a: string, b: string) => sharedStart([...a].reverse().join(''), [...b].reverse().join(''));

/** Textos mais curtos são palavras: só a mesma palavra conta. */
const SENTENCE = 6;
const ALIKE = 0.6;

/** O mesmo texto, ou a mesma frase com outro final (早く寝たほうがいいです e 早く寝たほうがいいですよ). */
export function alike(a: string, b: string): boolean {
  if (a === b) return true;
  return Math.min(a.length, b.length) >= SENTENCE && sharedStart(a, b) / Math.max(a.length, b.length) >= ALIKE;
}

/** As duas poderiam ser a resposta certa? */
function clashes(a: Choice, b: Choice): boolean {
  if (a.option === b.option || alike(a.source, b.source)) return true;
  if (a.sound !== undefined && a.sound === b.sound) return true;
  const senses = bareSensesOf(b.option);
  return bareSensesOf(a.option).some((sense) => senses.includes(sense));
}

/** O tipo da palavra pela escrita: verbos terminam em "u", adjetivos em い. */
function shapeOf(source: string): string {
  if (/^[ァ-ヶー]+$/.test(source)) return 'katakana';
  if (/[うくぐすつぬぶむる]$/.test(source)) return 'verb';
  return /い$/.test(source) ? 'adjective' : 'other';
}

/** O que a escrita já entrega da leitura (お母さん: começa com お, termina com さん) precisa valer para todas. */
function readingDistance({ source, option }: Choice, other: string): number {
  const start = /^[ぁ-ん]*/.exec(source)![0];
  const end = /[ぁ-ん]*$/.exec(source)![0];
  const missing = (other.startsWith(start) ? 0 : 1) + end.length - sharedEnd(end, other);
  return missing * 3 + Math.abs(other.length - option.length);
}

const OTHER_SHAPE = 100;

/**
 * Alternativas erradas, sem repetição e sem outra que também estaria certa. As mais parecidas com a certa vêm antes,
 * para a resposta não se destacar das outras. `reading`: as alternativas são leituras.
 */
export function wrongOptions(pool: Choice[], right: Choice, random: () => number, reading = false): string[] {
  const shape = shapeOf(right.source);
  const distance = (c: Choice) =>
    (shapeOf(c.source) === shape ? 0 : OTHER_SHAPE) + (reading ? readingDistance(right, c.option) : 0);
  const ranked = shuffle(pool, random)
    .map((choice) => ({ choice, at: distance(choice) }))
    .sort((a, b) => a.at - b.at);
  const picked: Choice[] = [];
  for (const { choice } of ranked) {
    if (picked.length === OPTIONS - 1) break;
    if (choice.option && ![right, ...picked].some((p) => clashes(p, choice))) picked.push(choice);
  }
  return picked.map((c) => c.option);
}
