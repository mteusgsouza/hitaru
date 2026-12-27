import type { Dictionary, DictionaryEntry, OnlineDictionary } from '../dictionary/Dictionary';
import { meaningRankerFor, readingsOf } from '../dictionary/searchKeys';

export interface DictionaryResult {
  entries: DictionaryEntry[];
  /** false = o dicionário online não respondeu: só há as palavras do app. */
  complete: boolean;
  /** Só quando nada foi achado: palavras parecidas, que vêm no app. */
  similar: DictionaryEntry[];
}

export interface SearchDictionaryDeps {
  dictionary: Dictionary;
  onlineDictionary: OnlineDictionary;
}

const isKana = (text: string) => /^[ぁ-ヶー]+$/.test(text);
const isHiragana = (text: string) => /^[ぁ-ゖー]+$/.test(text);

function sameWord(known: DictionaryEntry, found: DictionaryEntry): boolean {
  const readings = readingsOf(known.reading);
  if (!readingsOf(found.reading).some((r) => readings.includes(r))) return false;
  return found.expression === known.expression || found.forms.includes(known.expression) || isKana(known.expression);
}

/** Dentre as palavras achadas, a que melhor traduz o texto em português. */
function closest(known: DictionaryEntry[], text: string): DictionaryEntry | undefined {
  const rank = meaningRankerFor(text);
  const places = known.map((entry) => rank(entry) ?? Infinity);
  const best = Math.min(...places);
  return best === Infinity ? undefined : known[places.indexOf(best)];
}

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];

/** As palavras do app ficam onde estão e ganham os detalhes do dicionário online; as outras vêm depois. */
function merge(known: DictionaryEntry[], online: DictionaryEntry[]): DictionaryEntry[] {
  const left = [...online];
  const enriched = known.map((entry): DictionaryEntry => {
    const at = left.findIndex((found) => sameWord(entry, found));
    const [found] = at < 0 ? [] : left.splice(at, 1);
    if (!found) return entry;
    return {
      ...entry,
      level: entry.level ?? found.level,
      common: found.common,
      forms: union([found.expression], found.forms).filter((form) => form !== entry.expression),
      senses: found.senses,
      antonyms: union(entry.antonyms, found.antonyms),
    };
  });
  return [...enriched, ...left];
}

/** Dicionário: primeiro o que vem no app, em português; depois o completo, pela internet. */
export class SearchDictionary {
  constructor(private readonly deps: SearchDictionaryDeps) {}

  /** Só o que vem no app: responde na hora. */
  known = (text: string): Promise<DictionaryEntry[]> => this.deps.dictionary.search(text.trim());

  async execute(text: string): Promise<DictionaryResult> {
    const query = text.trim();
    if (!query) return { entries: [], complete: true, similar: [] };
    const known = await this.known(query);
    // O dicionário online não entende português: "comer" vira 食べる.
    const translated = closest(known, query);
    const online = await this.deps.onlineDictionary.search(translated?.expression ?? query).catch(() => null);
    const entries = await Promise.all(merge(known, online ?? []).map(this.inPortuguese));
    const similar = entries.length > 0 ? [] : await this.deps.dictionary.similar(query);
    return { entries, complete: online !== null, similar };
  }

  /** O que veio da internet fica em português quando o app conhece a palavra. */
  private inPortuguese = async (entry: DictionaryEntry): Promise<DictionaryEntry> => {
    // Só em hiragana, はし tanto pode ser ponte quanto hashi: melhor não arriscar.
    if (entry.meaning || isHiragana(entry.expression)) return entry;
    const known = await this.deps.dictionary.lookup(entry.expression);
    const same = known && readingsOf(known.reading).some((reading) => readingsOf(entry.reading).includes(reading));
    return same ? { ...entry, meaning: known.meaning } : entry;
  };
}
