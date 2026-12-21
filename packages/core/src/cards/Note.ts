import type { DeckId, NoteId } from '../shared/ids';

/**
 * Uma nota guarda o conteúdo; os cards são as "perguntas" geradas a partir dela.
 * Espelha o modelo do Anki para permitir importação/exportação sem perdas.
 */
export interface Note {
  id: NoteId;
  deckId: DeckId;
  /** GUID compatível com o Anki: evita duplicar notas na sincronização. */
  guid: string;
  fields: NoteFields;
  tags: string[];
  /** Preenchido em forks: aponta para a nota de origem (para receber atualizações). */
  sourceNoteId?: NoteId;
}

export interface NoteFields {
  /** Ex.: 食べる */
  expression: string;
  /** Ex.: たべる */
  reading: string;
  /** Ex.: comer */
  meaning: string;
  /** Campos extras livres (exemplos, notas, áudio...). */
  extra: Record<string, string>;
}
