import type { Card } from '../cards/Card';

/** Cards em aprendizado que vencem dentro desta janela voltam na mesma sessão (como o "learn ahead" do Anki). */
export const LEARN_AHEAD_MS = 20 * 60_000;

export function shouldRepeatInSession(card: Card, now: Date): boolean {
  const learning = card.srs.phase === 'learning' || card.srs.phase === 'relearning';
  return learning && card.srs.due.getTime() - now.getTime() <= LEARN_AHEAD_MS;
}
