import { plainText } from '../shared/plainText';
import { sharedStart } from '../shared/sharedStart';
import type { DictionaryEntry } from './Dictionary';
import { baseFormsOf } from './portuguese';
import { romajiToHiragana } from './romaji';

const KATAKANA = /[ァ-ヶ]/g;
/** Do katakana ao hiragana correspondente na tabela Unicode. */
const KANA_GAP = 0x60;

export const toHiragana = (text: string): string =>
  text.replace(KATAKANA, (c) => String.fromCharCode(c.charCodeAt(0) - KANA_GAP));

/** "alto; caro (preço)" → ["alto", "caro", "preço"]. */
export const sensesOf = (meaning: string): string[] => plainText(meaning).split(/[,;/()]/).map((s) => s.trim()).filter(Boolean);

/** Os sentidos sem as observações: "quente (clima)" e "quente, ameno (clima)" têm um em comum. */
export const bareSensesOf = (meaning: string): string[] => sensesOf(meaning.replace(/\([^)]*\)/g, ''));

/** Soma só o que falta: "amplo, espaçoso" e "amplo, largo" → "amplo, espaçoso, largo". */
export function joinMeanings(known: string, other: string): string {
  const senses = bareSensesOf(known);
  // As vírgulas dentro de parênteses são da observação, não separam sentidos.
  const missing = other.split(/[,;](?![^(]*\))/).filter((part) => bareSensesOf(part).some((sense) => !senses.includes(sense)));
  return [known, ...missing.map((part) => part.trim())].join(', ');
}

/** Um kanji pode trazer várias leituras separadas por "・". */
export const readingsOf = (reading: string): string[] => toHiragana(reading).replace(/ /g, '').split('・');

type Searchable = Pick<DictionaryEntry, 'expression' | 'reading' | 'meaning'>;


/** Quanto menor, mais parecida; null = não tem a ver. */
export type Ranker = (entry: Searchable) => number | null;

export function rankerFor(text: string): Ranker {
  const plain = plainText(text);
  const japanese = toHiragana(plain);
  const kana = romajiToHiragana(plain) ?? japanese;
  // Uma letra só combinaria com quase tudo.
  const partial = plain.length > 1 || !/^[a-z]$/.test(plain);

  return ({ expression, reading, meaning }) => {
    const written = toHiragana(plainText(expression));
    const readings = readingsOf(reading);
    const senses = sensesOf(meaning);
    // O que está entre parênteses é observação: "miar (animais)" não quer dizer animais.
    if (written === japanese || readings.includes(kana) || bareSensesOf(meaning).includes(plain)) return 0;
    if (!partial) return null;
    if (written.startsWith(japanese) || readings.some((r) => r.startsWith(kana)) || senses.some((s) => s.startsWith(plain))) return 1;
    return written.includes(japanese) || senses.some((s) => s.includes(` ${plain}`)) ? 2 : null;
  };
}

/** Só o que significa mesmo o texto, também conjugado ou no plural: "comprei" acha o que quer dizer "comprar". */
export function meaningRankerFor(text: string): Ranker {
  const forms = [plainText(text), ...baseFormsOf(text)];
  return ({ meaning }) => {
    const senses = bareSensesOf(meaning);
    const place = forms.findIndex((form) => senses.includes(form));
    return place < 0 ? null : place;
  };
}

/** Menos que isso em comum é coincidência. */
const MIN_START = 4;
const SIMILAR = 0.6;

/** O mesmo som escrito igual: "viagem" e "viajar", "ficar" e "fiquei". */
const soundOf = (text: string): string =>
  plainText(text).replace(/g(?=[ei])/g, 'j').replace(/gu(?=[ei])/g, 'g').replace(/qu(?=[ei])/g, 'c');

/** Palavras da mesma família em português ("viajou" → viajar, viagem): as que começam igual e têm tamanho próximo. */
export function similarRankerFor(text: string): Ranker {
  const wanted = soundOf(text);
  return ({ meaning }) => {
    const shared = bareSensesOf(meaning).map((sense) => {
      const start = sharedStart(wanted, soundOf(sense));
      return start < MIN_START ? 0 : start / Math.max(wanted.length, sense.length);
    });
    const best = Math.max(0, ...shared);
    return best < SIMILAR ? null : 1 - best;
  };
}
