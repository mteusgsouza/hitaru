import type { CapturedPhraseId, ImmersionEntryId, NoteId } from '../shared/ids';

/** Frase ou palavra anotada pelo usuário; só vai para decks privados. */
export interface CapturedPhrase {
  id: CapturedPhraseId;
  entryId: ImmersionEntryId;
  text: string;
  reading: string;
  meaning: string;
  /** Momento na mídia, como o usuário anotou (ex.: 06:12). */
  timestamp: string | null;
  /** Nota criada a partir da frase; null enquanto não entrou em nenhum deck. */
  noteId: NoteId | null;
  createdAt: Date;
}
