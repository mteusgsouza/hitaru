export interface DictionaryMatch {
  reading: string;
  meaning: string;
}

/** Porta de dicionário (adaptador JMdict depois). */
export interface Dictionary {
  lookup(text: string): Promise<DictionaryMatch | null>;
}
