import type { DictionaryEntry, OnlineDictionary } from '@hitaru/core';
import { toEntry, type JishoWord } from './toEntry';

/** A busca do próprio Jisho. O navegador a bloqueia (sem CORS): no site, ela passa por `/api/jisho`. */
export const JISHO_SEARCH_URL = 'https://jisho.org/api/v1/search/words';

export interface JishoOptions {
  url?: string;
  fetch?: typeof globalThis.fetch;
  timeoutMs?: number;
}

/** Buscas recentes: voltar à tela ou à palavra anterior não pede de novo. */
const MAX_CACHED = 50;

export class JishoDictionary implements OnlineDictionary {
  private readonly recent = new Map<string, DictionaryEntry[]>();

  constructor(private readonly options: JishoOptions = {}) {}

  search = async (text: string): Promise<DictionaryEntry[]> => {
    const known = this.recent.get(text);
    if (known) return known;
    const entries = (await this.request(text)).flatMap((word) => toEntry(word) ?? []);
    this.recent.set(text, entries);
    if (this.recent.size > MAX_CACHED) this.recent.delete(this.recent.keys().next().value!);
    return entries;
  };

  private async request(text: string): Promise<JishoWord[]> {
    const { url = JISHO_SEARCH_URL, fetch = globalThis.fetch, timeoutMs = 8000 } = this.options;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), timeoutMs);
    try {
      const response = await fetch(`${url}?keyword=${encodeURIComponent(text)}`, { signal: abort.signal });
      if (!response.ok) throw new Error(`O dicionário respondeu ${response.status}.`);
      const { data } = (await response.json()) as { data?: unknown };
      if (!Array.isArray(data)) throw new Error('O dicionário respondeu num formato desconhecido.');
      return data as JishoWord[];
    } finally {
      clearTimeout(timer);
    }
  }
}
