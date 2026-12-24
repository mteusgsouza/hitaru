import type { AnkiAccess, AnkiCardUpdate, AnkiClient, AnkiReview } from '@hitaru/core';

/** O módulo nativo (`apps/mobile/modules/anki-droid`), que fala com o ContentProvider. */
export interface AnkiDroidBridge {
  isInstalled(): boolean;
  requestPermission(): Promise<boolean>;
  /** false = o AnkiDroid não tem esse card. */
  answerCard(noteId: string, ord: number, ease: number, timeMs: number): Promise<boolean>;
}

/**
 * Repete no AnkiDroid as respostas dadas no app. O provider dele não mostra o histórico,
 * então o caminho de volta é exportar um `.apkg` de lá.
 */
export class AnkiDroidClient implements AnkiClient {
  readonly app = 'ankidroid';
  readonly canPull = false;

  constructor(
    private readonly bridge: AnkiDroidBridge,
    private readonly now: () => number = Date.now,
  ) {}

  async connect(): Promise<AnkiAccess> {
    if (!this.bridge.isInstalled()) return 'unreachable';
    return (await this.bridge.requestPermission()) ? 'ready' : 'denied';
  }

  pull = async () => [];

  async push(updates: AnkiCardUpdate[]): Promise<AnkiReview[]> {
    const accepted: AnkiReview[] = [];
    for (const { card, reviews } of updates) {
      for (const review of reviews) {
        // O id é um long do Android: como texto, a ponte não o converte para ponto flutuante.
        const ok = await this.bridge.answerCard(String(card.noteId), card.ord, review.ease, review.time);
        if (!ok) break;
        accepted.push({ ...review, sentAt: this.now() });
      }
    }
    return accepted;
  }
}
