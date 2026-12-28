import { plainText } from '../shared/plainText';
import { sharedStart } from '../shared/sharedStart';
import type { DictionaryEntry } from './Dictionary';
import { baseFormsOf, irregularVerbsOf } from './portuguese';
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

/** Separa sem cortar os parênteses: "quente (clima, água); caro" tem dois sentidos. */
const split = (text: string, by: ',' | ';'): string[] =>
  text.split(by === ',' ? /,(?![^(]*\))/ : /;(?![^(]*\))/).map((part) => part.trim()).filter(Boolean);

/** Os sinônimos de cada sentido: "alto; caro, custoso" → [["alto"], ["caro", "custoso"]]. */
const groupsOf = (meaning: string): string[][] => split(meaning, ';').map((group) => split(group, ','));

/** Soma só o que falta, cada sinônimo no seu sentido: "amigo" e "amigo, colega; fã" → "amigo, colega; fã". */
export function joinMeanings(known: string, other: string): string {
  const groups = groupsOf(known);
  const has = (group: string[], part: string) => bareSensesOf(part).every((sense) => bareSensesOf(group.join(',')).includes(sense));
  for (const group of groupsOf(other)) {
    const same = groups.find((mine) => group.some((part) => has(mine, part)));
    const missing = group.filter((part) => !groups.some((mine) => has(mine, part)));
    if (same) same.push(...missing);
    else if (missing.length > 0) groups.push(missing);
  }
  return groups.map((group) => group.join(', ')).join('; ');
}

/** Um kanji pode trazer várias leituras separadas por "・". */
export const readingsOf = (reading: string): string[] => toHiragana(reading).replace(/ /g, '').split('・');

export type Searchable = Pick<DictionaryEntry, 'expression' | 'reading' | 'meaning' | 'forms'>;

/** Quanto menor, mais parecida; null = não tem a ver. */
export type Ranker = (entry: Searchable) => number | null;

/** Sentidos além deste contam igual. */
const LAST_GROUP = 9;

/** De 0 a 1: 0 quando é o primeiro sentido; mais perto de 1 quando é um dos últimos. null = não é um dos sentidos. */
function depthOf(meaning: string, form: string): number | null {
  const groups = groupsOf(meaning).map((group) => bareSensesOf(group.join(',')));
  const at = groups.findIndex((group) => group.includes(form));
  if (at < 0) return null;
  // "banco" é antes 銀行 (banco) do que 椅子 (cadeira, assento, banco).
  const second = groups[at]![0] === form ? 0 : 0.5;
  return (Math.min(at, LAST_GROUP) + second) / (LAST_GROUP + 1);
}

/**
 * Só o que significa mesmo o texto, também conjugado ou no plural: "comprei" acha o que quer dizer "comprar".
 * A parte inteira é a posição do palpite, com o próprio texto em 0; a fração diz se é o sentido principal.
 */
export function meaningRankerFor(text: string): Ranker {
  const forms = [plainText(text), ...baseFormsOf(text)];
  return ({ meaning }) => {
    const senses = bareSensesOf(meaning);
    const place = forms.findIndex((form) => senses.includes(form));
    return place < 0 ? null : place + (depthOf(meaning, forms[place]!) ?? 0);
  };
}

/** "ima" pode ser 今; "ímã", com acento do português, não. null = não é japonês em letras latinas. */
export const kanaOf = (text: string): string | null => (/[áàâãçéêíóôõú]/i.test(text) ? null : romajiToHiragana(plainText(text)));

/** Onde começa cada grupo: a própria palavra, palpites de conjugação ou plural, as que começam igual e as que têm o texto no meio. */
export const PLACES = { exact: 0, inflected: 1, start: 2, inside: 3 } as const;
/** Mantém a ordem dos palpites sem passar para o próximo lugar. */
const GUESS_STEP = 0.001;

/** Uma letra só combinaria com quase tudo. */
export const isPartial = (plain: string): boolean => plain.length > 1 || !/^[a-z]$/.test(plain);

interface Spelling {
  written: string[];
  readings: string[];
  senses: string[];
}

/** As que começam pelo texto e as que o têm no meio. */
function partialRankerFor(plain: string, japanese: string, kana: string): (spelling: Spelling) => number | null {
  if (!isPartial(plain)) return () => null;
  return ({ written, readings, senses }) => {
    const starts = [...written, ...senses].some((s) => s.startsWith(japanese)) || readings.some((r) => r.startsWith(kana));
    if (starts) return PLACES.start;
    return written.some((w) => w.includes(japanese)) || senses.some((s) => s.includes(` ${plain}`)) ? PLACES.inside : null;
  };
}

export function rankerFor(text: string): Ranker {
  const plain = plainText(text);
  const japanese = toHiragana(plain);
  const kana = kanaOf(text) ?? japanese;
  const rankPartial = partialRankerFor(plain, japanese, kana);
  const rankMeaning = meaningRankerFor(text);
  // "fui" é ir com certeza; as outras formas são palpites.
  const certain = irregularVerbsOf(text).length;

  return ({ expression, reading, meaning, forms }) => {
    const written = [expression, ...forms].map((form) => toHiragana(plainText(form)));
    const readings = readingsOf(reading);
    // O que está entre parênteses é observação: "miar (animais)" não quer dizer animais.
    const named = rankMeaning({ expression, reading, meaning, forms }) ?? Infinity;
    if (written.includes(japanese) || readings.includes(kana)) return PLACES.exact;
    if (named < certain + 1) return PLACES.exact + (named % 1);
    if (named < Infinity) return PLACES.inflected + named * GUESS_STEP;
    return rankPartial({ written, readings, senses: sensesOf(meaning) });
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
