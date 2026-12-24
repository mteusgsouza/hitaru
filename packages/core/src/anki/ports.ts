import type { AnkiCard, AnkiPackage, AnkiReview } from './AnkiPackage';

/** Porta para o formato `.apkg`. */
export interface AnkiPackageCodec {
  read(bytes: Uint8Array): Promise<AnkiPackage>;
  write(pkg: AnkiPackage): Promise<Uint8Array>;
}

export interface PickedFile {
  name: string;
  bytes: Uint8Array;
}

/** Porta para escolher e entregar arquivos (seletor e compartilhamento do sistema). */
export interface FileExchange {
  /** null = o usuário desistiu. */
  pick(): Promise<PickedFile | null>;
  deliver(file: PickedFile): Promise<void>;
}

export type AnkiAccess = 'ready' | 'unreachable' | 'denied';

export interface AnkiCardProgress {
  card: AnkiCard;
  reviews: AnkiReview[];
}

export interface AnkiCardUpdate extends AnkiCardProgress {
  /** false = só o histórico: o agendamento que vale já é o do Anki. */
  reschedule: boolean;
}

/** Porta para um Anki aberto neste aparelho (AnkiConnect no computador, AnkiDroid no Android). */
export interface AnkiClient {
  readonly app: 'anki' | 'ankidroid';
  /** O AnkiDroid só recebe respostas: ele não mostra o histórico a outros apps. */
  readonly canPull: boolean;
  connect(): Promise<AnkiAccess>;
  /** Situação atual dos cards; os que não existem lá ficam de fora. */
  pull(cards: AnkiCard[]): Promise<AnkiCardProgress[]>;
  /** Envia as respostas novas e devolve as aceitas. `card` já é o estado depois delas. */
  push(updates: AnkiCardUpdate[]): Promise<AnkiReview[]>;
}
