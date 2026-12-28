import type { Note } from '../cards/Note';
import { relationOf } from '../exercises/relatedWords';
import type { JlptLevel } from '../profile/Goal';
import { newDictionaryEntry, type DictionaryEntry, type KnownWord } from './Dictionary';
import { joinMeanings, readingsOf } from './searchKeys';

const addTo = (list: string[], word: string) => void (list.includes(word) || list.push(word));

/** Palavras de várias fontes, reunidas: cada uma aparece uma vez, com o que as fontes sabem dela. */
export class WordIndex {
  private readonly entries = new Map<string, DictionaryEntry>();
  private readonly written = new Set<string>();

  list = (): DictionaryEntry[] => [...this.entries.values()];

  /** Palavra nova, ou mais sentidos de uma que já está aqui. */
  add({ expression, reading, meaning, forms = [], common = false }: KnownWord): DictionaryEntry {
    const said = readingsOf(reading).join('・');
    const key = `${expression}/${said}`;
    const known = this.entries.get(key) ?? this.writtenAs(forms, said);
    const entry = known ?? newDictionaryEntry({ expression, reading, meaning });
    // Cada fonte pode explicar a mesma palavra de um jeito.
    if (known) entry.meaning = joinMeanings(known.meaning, meaning);
    else this.entries.set(key, entry);
    entry.common ||= common;
    [expression, ...forms].forEach((form) => void (form === entry.expression || addTo(entry.forms, form)));
    this.written.add(expression);
    return entry;
  }

  /** A mesma palavra, já conhecida com outra grafia. */
  private writtenAs(forms: readonly string[], said: string): DictionaryEntry | undefined {
    return forms.map((form) => this.entries.get(`${form}/${said}`)).find((entry) => entry !== undefined);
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
