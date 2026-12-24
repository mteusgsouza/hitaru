import type { UserId } from '../shared/ids';

/**
 * Uma linha que mudou. O sync não conhece o significado dos dados: quem os guarda no aparelho
 * (`SyncStore`) os entrega e recebe prontos.
 */
export interface SyncChange {
  table: string;
  id: string;
  /** Milissegundos; entre duas versões da mesma linha, vale a mais recente. */
  changedAt: number;
  /** null = a linha foi apagada. */
  data: Record<string, unknown> | null;
}

export interface PendingChange extends SyncChange {
  /** Muda a cada edição: confirmar um envio não descarta o que foi editado durante ele. */
  seq: number;
}

/** O que uma conta deixou por enviar neste aparelho quando outra entrou nele. */
export interface ShelvedChanges {
  /** O aparelho, como a conta o conhecia: com outro nome, o servidor devolve estas mudanças a ele. */
  deviceId: string;
  changes: PendingChange[];
}

export interface SyncState {
  /** A conta dona dos dados deste aparelho; continua aqui depois de sair. null = nunca entrou. */
  accountId: UserId | null;
  /** Identifica este aparelho, para o servidor não devolver o que ele mesmo enviou. */
  deviceId: string | null;
  /** Até onde as mudanças da conta já foram recebidas. */
  cursor: number;
  lastSyncedAt: Date | null;
  /** Mudanças ainda não enviadas. */
  pending: number;
}

/** O lado do aparelho. */
export interface SyncStore {
  state(): Promise<SyncState>;
  /**
   * Liga os dados do aparelho à conta. O que foi feito sem conta vai junto, mas cede ao que
   * a conta já tiver; nos cards, vale o estudado por último.
   */
  link(accountId: UserId, deviceId: string): Promise<void>;
  pending(limit: number): Promise<PendingChange[]>;
  confirm(changes: PendingChange[]): Promise<void>;
  /** Grava tudo ou nada, junto com o cursor. */
  apply(changes: SyncChange[], cursor: number): Promise<void>;
  finish(at: Date): Promise<void>;
  /** Esquece a conta e guarda os dados, prontos para subir inteiros se a pessoa entrar em outra. */
  unlink(): Promise<void>;
  /** Tira do aparelho os dados da conta e guarda à parte o que ela ainda não enviou. */
  shelve(): Promise<void>;
  /** Um lote do que a conta deixou à parte. null = nada. */
  shelved(accountId: UserId, limit: number): Promise<ShelvedChanges | null>;
  /** Estas já foram enviadas. */
  unshelve(changes: PendingChange[]): Promise<void>;
}

export interface SyncPage {
  changes: SyncChange[];
  cursor: number;
}

/** O lado do servidor, sempre na conta que entrou. */
export interface SyncGateway {
  push(deviceId: string, changes: SyncChange[]): Promise<void>;
  /** Mudanças de outros aparelhos depois de `after`, na ordem em que o servidor as recebeu. */
  pull(deviceId: string, after: number, limit: number): Promise<SyncPage>;
}
