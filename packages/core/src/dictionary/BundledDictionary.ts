import type { Note } from '../cards/Note';
import type { DeckPackage } from '../catalog/CatalogGateway';
import { relationOf, type RelatedWord } from '../exercises/relatedWords';
import { JLPT_LEVELS, type JlptLevel } from '../profile/Goal';
import { newDictionaryEntry, type Dictionary, type DictionaryEntry } from './Dictionary';
import { joinMeanings, meaningRankerFor, rankerFor, readingsOf, similarRankerFor, type Ranker } from './searchKeys';

const MAX_RESULTS = 20;
const MAX_SIMILAR = 5;

const levelOf = (tags: readonly string[]): JlptLevel | null => JLPT_LEVELS.find((l) => tags.includes(l.toLowerCase())) ?? null;

const addTo = (list: string[], word: string) => void (list.includes(word) || list.push(word));

/** As palavras dos decks oficiais, reunidas: cada uma aparece uma vez, com o que os decks sabem dela. */
class WordIndex {
  readonly entries = new Map<string, DictionaryEntry>();
  private readonly written = new Set<string>();

  /** Palavra nova, ou mais sentidos de uma que já está aqui. */
  add({ expression, reading, meaning }: RelatedWord): DictionaryEntry {
    const key = `${expression}/${readingsOf(reading).join('・')}`;
    const entry = this.entries.get(key) ?? newDictionaryEntry({ expression, reading, meaning });
    // Cada deck pode explicar a mesma palavra de um jeito.
    entry.meaning = joinMeanings(entry.meaning, meaning);
    this.entries.set(key, entry);
    this.written.add(expression);
    return entry;
  }

  addWord({ fields }: Note, level: JlptLevel | null): void {
    const entry = this.add(fields);
    const { example, translation } = fields.extra;
    if (example && translation) entry.example ??= { text: example, translation };
    entry.level ??= level;
    this.relate(entry, fields);
  }

  /** O kanji solto só entra quando não é também uma palavra, que diz mais. */
  addKanji({ fields }: Note, level: JlptLevel | null): void {
    if (!this.written.has(fields.expression)) this.add(fields).level ??= level;
  }

  /** Vale nos dois sentidos: se rápido é o oposto de lento, lento é o oposto de rápido. */
  private relate(entry: DictionaryEntry, fields: Note['fields']): void {
    const exercise = relationOf(fields);
    if (!exercise || exercise.relation === 'pair') return;
    const list = exercise.relation === 'synonym' ? 'synonyms' : 'antonyms';
    for (const word of exercise.right) {
      addTo(entry[list], word.expression);
      addTo(this.add(word)[list], entry.expression);
    }
  }
}

function indexWords(packages: readonly DeckPackage[], extras: readonly RelatedWord[]): DictionaryEntry[] {
  const index = new WordIndex();
  const each = (category: string, use: (note: Note, level: JlptLevel | null) => void) =>
    packages.filter((p) => p.deck.category === category)
      .forEach(({ deck, notes }) => notes.forEach((note) => use(note, levelOf(deck.tags))));
  each('vocabulary', (note, level) => index.addWord(note, level));
  extras.forEach((word) => index.add(word));
  each('kanji', (note, level) => index.addKanji(note, level));
  return [...index.entries.values()];
}

/** Dicionário com o conteúdo dos decks oficiais e palavras extras. Só é montado na primeira busca. */
export class BundledDictionary implements Dictionary {
  private words: DictionaryEntry[] | null = null;

  constructor(
    private readonly packages: () => readonly DeckPackage[],
    private readonly extras: readonly RelatedWord[] = [],
  ) {}

  private all = () => (this.words ??= indexWords(this.packages(), this.extras));

  /** Da mais para a menos parecida; `place` 0 é a própria palavra. */
  private ranked(rank: Ranker): { entry: DictionaryEntry; place: number }[] {
    const ranked = this.all().flatMap((entry) => {
      const place = rank(entry);
      return place === null ? [] : [{ entry, place }];
    });
    return ranked.sort((a, b) => a.place - b.place);
  }

  lookup = async (text: string) => {
    const word = this.all().find((e) => e.expression === text) ?? this.all().find((e) => e.reading === text);
    return word ? { reading: word.reading, meaning: word.meaning } : null;
  };

  search = async (text: string): Promise<DictionaryEntry[]> => {
    if (!text.trim()) return [];
    const found = this.ranked(rankerFor(text));
    // "comi" é comer, embora só "comida" comece igual.
    const inflected = found[0]?.place === 0 ? [] : this.ranked(meaningRankerFor(text));
    return [...new Set([...inflected, ...found].map(({ entry }) => entry))].slice(0, MAX_RESULTS);
  };

  similar = async (text: string): Promise<DictionaryEntry[]> =>
    this.ranked(similarRankerFor(text)).slice(0, MAX_SIMILAR).map(({ entry }) => entry);
}
