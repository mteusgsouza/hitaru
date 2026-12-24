/** Conteúdo de uma coleção do Anki, independente da versão do arquivo. */
export interface AnkiPackage {
  decks: AnkiDeck[];
  noteTypes: AnkiNoteType[];
  notes: AnkiNote[];
  cards: AnkiCard[];
  reviews: AnkiReview[];
  /** Imagens e áudios do arquivo: o app não os guarda, só avisa. */
  mediaCount: number;
}

export interface AnkiDeck {
  id: number;
  /** Subdecks separados por "::". */
  name: string;
}

export interface AnkiNoteType {
  id: number;
  name: string;
  cloze: boolean;
  fields: string[];
  templates: AnkiTemplate[];
  css: string;
  /** Definição completa, como no Anki, para voltar igual na exportação. */
  source?: Record<string, unknown>;
}

export interface AnkiTemplate {
  name: string;
  front: string;
  back: string;
}

export interface AnkiNote {
  id: number;
  guid: string;
  noteTypeId: number;
  /** Última edição, em segundos. */
  mod: number;
  tags: string[];
  /** HTML, na ordem dos campos do tipo de nota. */
  fields: string[];
}

export const ANKI_TYPE = { new: 0, learning: 1, review: 2, relearning: 3 } as const;
export const ANKI_QUEUE = { suspended: -1, new: 0, learning: 1, review: 2 } as const;

export interface AnkiCard {
  id: number;
  noteId: number;
  deckId: number;
  /** Posição do modelo de card no tipo de nota. */
  ord: number;
  mod: number;
  type: number;
  queue: number;
  /**
   * Posição (novo), segundos desde 1970 (aprendendo) ou dia absoluto (revisão; ver `ankiDay`).
   * No arquivo o dia é relativo à criação da coleção: quem lê e grava converte.
   */
  due: number;
  /** Dias. */
  ivl: number;
  /** Facilidade do SM-2, em milésimos. */
  factor: number;
  reps: number;
  lapses: number;
  left: number;
  flags: number;
  /** JSON com o estado FSRS (`s`, `d`, `lrt`) e outros dados do Anki. */
  data: string;
}

/** Uma linha do `revlog`. */
export interface AnkiReview {
  /** Momento da resposta, em milissegundos. */
  id: number;
  cardId: number;
  /** 1 a 4; 0 = reagendado à mão. */
  ease: number;
  /** Dias, ou segundos se negativo. */
  ivl: number;
  lastIvl: number;
  factor: number;
  time: number;
  /** 0 aprender, 1 revisar, 2 reaprender, 3 filtrado, 4 e 5 reagendamento. */
  type: number;
  /** Quando a resposta foi repetida no AnkiDroid, que grava a hora do envio e não a original. */
  sentAt?: number;
}
