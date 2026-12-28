import type { Note } from '../cards/Note';
import type { DeckPackage } from '../catalog/CatalogGateway';
import { JLPT_LEVELS, type JlptLevel } from '../profile/Goal';
import type { Dictionary, DictionaryEntry, KnownWord, WordSource } from './Dictionary';
import { WordIndex } from './WordIndex';
import { WordSearch } from './WordSearch';

const levelOf = (tags: readonly string[]): JlptLevel | null => JLPT_LEVELS.find((l) => tags.includes(l.toLowerCase())) ?? null;

/** Quem vem antes explica primeiro a palavra: os decks, depois as outras fontes. */
function indexWords(packages: readonly DeckPackage[], extras: readonly KnownWord[]): DictionaryEntry[] {
  const index = new WordIndex();
  const each = (category: string, use: (note: Note, level: JlptLevel | null) => void) =>
    packages.filter((p) => p.deck.category === category)
      .forEach(({ deck, notes }) => notes.forEach((note) => use(note, levelOf(deck.tags))));
  each('vocabulary', (note, level) => index.addWord(note, level));
  extras.forEach((word) => index.add(word));
  each('kanji', (note, level) => index.addKanji(note, level));
  return index.list();
}

/** Dicionário com o conteúdo dos decks oficiais e palavras extras. Só é montado na primeira busca. */
export class BundledDictionary implements Dictionary {
  private own: WordSearch | null = null;
  private all: Promise<WordSearch> | null = null;

  /** `more`: as palavras que vêm num arquivo à parte. */
  constructor(
    private readonly packages: () => readonly DeckPackage[],
    private readonly extras: readonly KnownWord[] = [],
    private readonly more: WordSource | null = null,
  ) {}

  private ownWords = (): WordSearch => (this.own ??= new WordSearch(indexWords(this.packages(), this.extras)));

  private async withMore(source: WordSource): Promise<WordSearch> {
    const more = await source.load();
    return new WordSearch(indexWords(this.packages(), [...this.extras, ...more]));
  }

  /** Se o arquivo à parte não abrir (no site, sem internet), ficam as palavras do app, e a próxima busca tenta de novo. */
  private async allWords(): Promise<WordSearch> {
    if (!this.more) return this.ownWords();
    this.all ??= this.withMore(this.more);
    return this.all.catch(() => {
      this.all = null;
      return this.ownWords();
    });
  }

  lookup = async (text: string) => {
    const own = this.ownWords();
    const word = own.written(text) ?? own.said(text)[0] ?? (await this.lookupMore(text));
    return word ? { reading: word.reading, meaning: word.meaning } : null;
  };

  private async lookupMore(text: string): Promise<DictionaryEntry | undefined> {
    const all = await this.allWords();
    const [said, another] = all.said(text);
    // Só pela leitura, はし tanto pode ser ponte quanto hashi: com mais de uma, melhor não arriscar.
    return all.written(text) ?? (another ? undefined : said);
  }

  /** A tela abre com a busca vazia: ainda não é hora de ler o arquivo. */
  search = async (text: string): Promise<DictionaryEntry[]> => (text.trim() ? (await this.allWords()).search(text) : []);

  similar = async (text: string): Promise<DictionaryEntry[]> => (await this.allWords()).similar(text);
}
