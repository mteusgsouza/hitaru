import type { JlptLevel } from '../profile/Goal';

export interface DictionaryMatch {
  reading: string;
  meaning: string;
}

/** Um sentido da palavra, em inglês: é a língua do dicionário online. */
export interface DictionarySense {
  definitions: string[];
  /** Classe da palavra, com os nomes do dicionário ("Noun", "Ichidan verb"). */
  parts: string[];
  notes: string[];
}

export interface DictionaryEntry {
  expression: string;
  reading: string;
  /** Em português; vazio quando só o dicionário online conhece a palavra. */
  meaning: string;
  example: { text: string; translation: string } | null;
  level: JlptLevel | null;
  common: boolean;
  /** Outras grafias. */
  forms: string[];
  senses: DictionarySense[];
  synonyms: string[];
  antonyms: string[];
}

export const newDictionaryEntry = (known: Partial<DictionaryEntry> & Pick<DictionaryEntry, 'expression' | 'reading'>): DictionaryEntry => ({
  meaning: '', example: null, level: null, common: false, forms: [], senses: [], synonyms: [], antonyms: [], ...known,
});

/** Uma palavra que já vem no app, com o significado em português. */
export interface KnownWord extends DictionaryMatch {
  expression: string;
  /** Outras grafias. */
  forms?: readonly string[];
  common?: boolean;
}

/** Muitas palavras num arquivo à parte, que só é lido na primeira busca. */
export interface WordSource {
  load(): Promise<readonly KnownWord[]>;
}

/** As palavras que vêm no app, em português: na hora e sem conexão. */
export interface Dictionary {
  /** Só a palavra exata, para preencher um card. */
  lookup(text: string): Promise<DictionaryMatch | null>;
  /** Por japonês, romaji ou português, da mais para a menos parecida. */
  search(text: string): Promise<DictionaryEntry[]>;
  /** Para quando nada foi achado: palavras parecidas em português. */
  similar(text: string): Promise<DictionaryEntry[]>;
}

/** Dicionário completo, pela internet. Falha sem conexão. */
export interface OnlineDictionary {
  search(text: string): Promise<DictionaryEntry[]>;
}
