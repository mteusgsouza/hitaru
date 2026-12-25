import type { Card } from '../cards/Card';

/** Cards em aprendizado que vencem dentro desta janela voltam na mesma sessão (como o "learn ahead" do Anki). */
export const LEARN_AHEAD_MS = 20 * 60_000;

export function shouldRepeatInSession(card: Card, now: Date): boolean {
  const learning = card.srs.phase === 'learning' || card.srs.phase === 'relearning';
  return learning && card.srs.due.getTime() - now.getTime() <= LEARN_AHEAD_MS;
}

/** Quantos outros cards aparecem, no mínimo, antes de um repetido (se houver tantos). */
const REPEAT_GAP = 2;

/** A fila de uma sessão: os `fresh` primeiros são a passada inicial; depois deles vêm os repetidos. */
export interface SessionQueue<T> {
  items: readonly T[];
  fresh: number;
  /** Onde a pessoa está. */
  index: number;
}

/**
 * Devolve à fila o card que acabou de ser respondido, num lugar sorteado entre os repetidos. Pôr sempre no
 * fim refaria a ordem da primeira passada, e a pessoa decoraria a sequência em vez dos cards.
 */
export function requeue<T>({ items, fresh, index }: SessionQueue<T>, item: T, random: () => number): T[] {
  const first = Math.min(Math.max(index + 1 + REPEAT_GAP, fresh), items.length);
  const at = first + Math.floor(random() * (items.length - first + 1));
  return [...items.slice(0, at), item, ...items.slice(at)];
}
