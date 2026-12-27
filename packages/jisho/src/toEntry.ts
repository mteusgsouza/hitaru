import { JLPT_LEVELS, newDictionaryEntry, type DictionaryEntry, type DictionarySense, type JlptLevel } from '@hitaru/core';

/** O que usamos da resposta. A API não tem documentação: qualquer campo pode faltar. */
export interface JishoWord {
  is_common?: boolean;
  jlpt?: string[];
  japanese?: { word?: string; reading?: string }[];
  senses?: JishoSense[];
}

interface JishoSense {
  english_definitions?: string[];
  parts_of_speech?: string[];
  tags?: string[];
  info?: string[];
  antonyms?: string[];
}

const MAX_SENSES = 6;
const KANA_ALONE = /usually written using kana alone/i;
const WIKIPEDIA = 'Wikipedia definition';

const unique = (texts: (string | undefined)[]) => [...new Set(texts.filter((t) => t !== undefined && t !== ''))] as string[];

/** Uma palavra pode estar em mais de um nível: vale o primeiro em que ela aparece. */
const levelOf = (tags: string[] = []): JlptLevel | null =>
  JLPT_LEVELS.find((level) => tags.includes(`jlpt-${level.toLowerCase()}`)) ?? null;

/** "遅い・おそい・1" → "遅い" */
const wordOf = (reference: string) => reference.split('・')[0]!;

const toSense = ({ english_definitions = [], parts_of_speech = [], tags = [], info = [] }: JishoSense): DictionarySense => ({
  definitions: english_definitions,
  parts: parts_of_speech.filter(Boolean),
  notes: [...tags.filter((t) => !KANA_ALONE.test(t)), ...info],
});

const isUseful = ({ english_definitions, parts_of_speech }: JishoSense) =>
  !!english_definitions?.length && !parts_of_speech?.includes(WIKIPEDIA);

/** A grafia mais usada: em kana quando o dicionário diz que a palavra costuma ser escrita assim. */
function spellingOf({ word = '', reading = '' }: { word?: string; reading?: string }, [first]: JishoSense[]): string {
  const kanaAlone = first?.tags?.some((t) => KANA_ALONE.test(t)) ?? false;
  return kanaAlone ? reading || word : word || reading;
}

/** null = resultado sem leitura ou sem sentido, que não ajuda ninguém. */
export function toEntry({ is_common, jlpt, japanese = [], senses = [] }: JishoWord): DictionaryEntry | null {
  const [main = {}] = japanese;
  const useful = senses.filter(isUseful).slice(0, MAX_SENSES);
  const expression = spellingOf(main, useful);
  if (!expression || useful.length === 0) return null;

  return newDictionaryEntry({
    expression,
    reading: main.reading || expression,
    common: is_common ?? false,
    level: levelOf(jlpt),
    forms: unique(japanese.map((j) => j.word)).filter((form) => form !== expression),
    senses: useful.map(toSense),
    antonyms: unique(useful.flatMap((s) => (s.antonyms ?? []).map(wordOf))),
  });
}
