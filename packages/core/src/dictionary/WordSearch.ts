import { plainText } from '../shared/plainText';
import type { DictionaryEntry } from './Dictionary';
import { LineIndex } from './LineIndex';
import { baseFormsOf } from './portuguese';
import { bareSensesOf, isPartial, kanaOf, PLACES, rankerFor, similarRankerFor, toHiragana, type Ranker } from './searchKeys';

const MAX_RESULTS = 20;
const MAX_SIMILAR = 5;

interface Ranked {
  entry: DictionaryEntry;
  place: number;
}

/** Sem os separadores, toda palavra do significado vem logo depois de um espaço. */
const spaced = (text: string): string => plainText(text).replace(/[,;/()]\s*/g, ' ');
const kana = (text: string): string => toHiragana(plainText(text));

/** O começo que as palavras parecidas têm em comum; antes de letras que mudam na conjugação ("ficar", "fiquei"), menos. */
const familyOf = (plain: string): string => plain.slice(0, /[cgjq]/.test(plain[2] ?? '') ? 2 : 3);

/** Busca numa lista grande: os índices separam as candidatas, e só elas têm a semelhança medida. */
export class WordSearch {
  private readonly meanings: LineIndex;
  private readonly spellings: LineIndex;

  /** Entre as igualmente parecidas, vale a ordem de `entries`. */
  constructor(private readonly entries: readonly DictionaryEntry[]) {
    this.meanings = new LineIndex(entries.map((e) => ` ${e.meaning}`), spaced);
    this.spellings = new LineIndex(entries.map((e) => [e.expression, e.reading.replaceAll(' ', ''), ...e.forms].join(' ')), kana);
  }

  /** A palavra que se escreve assim. */
  written = (text: string): DictionaryEntry | undefined =>
    this.entries.find((e) => e.expression === text) ?? this.entries.find((e) => e.forms.includes(text));

  /** As que se leem assim. */
  said = (text: string): DictionaryEntry[] => this.entries.filter((e) => e.reading === text);

  search(text: string): DictionaryEntry[] {
    const plain = plainText(text);
    if (!plain) return [];
    const latin = isPartial(plain) ? [plain, ...baseFormsOf(text)] : [];
    const japanese = new Set([toHiragana(plain), kanaOf(text) ?? '']);
    const near = this.near(latin, [...japanese].filter(Boolean));
    const ranked = this.ranked(near, rankerFor(text));
    // "comida" já é uma palavra: não precisa ser lida como uma forma de "comer".
    const named = ranked.some(({ entry, place }) => place < PLACES.inflected && bareSensesOf(entry.meaning).includes(plain));
    const isGuess = ({ place }: Ranked) => place >= PLACES.inflected && place < PLACES.start;
    return ranked.filter((found) => !named || !isGuess(found)).slice(0, MAX_RESULTS).map(({ entry }) => entry);
  }

  similar(text: string): DictionaryEntry[] {
    const near = this.near([familyOf(plainText(text))], []);
    return this.ranked(near, similarRankerFor(text)).slice(0, MAX_SIMILAR).map(({ entry }) => entry);
  }

  /** As que têm uma palavra começando assim no significado, ou um destes trechos na escrita ou na leitura. */
  private near(latin: readonly string[], japanese: readonly string[]): DictionaryEntry[] {
    const lines = new Set([
      ...latin.flatMap((word) => this.meanings.linesWith(` ${word}`)),
      ...japanese.flatMap((part) => this.spellings.linesWith(part)),
    ]);
    return [...lines].sort((a, b) => a - b).map((line) => this.entries[line]!);
  }

  private ranked(entries: readonly DictionaryEntry[], rank: Ranker): Ranked[] {
    const ranked = entries.flatMap((entry) => {
      const place = rank(entry);
      return place === null ? [] : [{ entry, place }];
    });
    return ranked.sort((a, b) => a.place - b.place);
  }
}
