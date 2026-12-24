import type { SrsPhase, SrsState } from '../review/SrsState';
import { newSrsState } from '../review/SrsState';
import { ANKI_QUEUE, ANKI_TYPE, type AnkiCard, type AnkiReview } from './AnkiPackage';
import { ankiDay, dateOfAnkiDay, toSeconds } from './days';

const PHASES: readonly SrsPhase[] = ['new', 'learning', 'review', 'relearning'];
const DAY_MS = 86_400_000;
const DEFAULT_FACTOR = 2500;
/** Passos de aprendizado padrão (1 min, 10 min) e de reaprendizado (10 min). */
const STEPS = { learning: 2, relearning: 1 };
/** Dias são da ordem de 20 mil; segundos, de um bilhão. */
const FIRST_SECONDS = 1_000_000_000;

export const isDueInSeconds = (due: number) => due > FIRST_SECONDS;
export const isAnswer = (review: AnkiReview) => review.ease >= 1 && review.ease <= 4 && review.type <= 3;

interface CardData {
  s?: number;
  d?: number;
  lrt?: number;
}

export function parseCardData(data: string): CardData & Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(data || '{}');
    return value && typeof value === 'object' ? (value as CardData & Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * Memória FSRS de quem usava o SM-2: a mesma conversão do Anki, com os pesos padrão do FSRS
 * e retenção de 90% (em que a estabilidade é o próprio intervalo).
 */
export function memoryFromSm2(factor: number, ivl: number): { stability: number; difficulty: number } {
  const stability = Math.max(ivl, 0.1);
  const growth = Math.exp(1.8722) * stability ** -0.1666 * (Math.exp(0.1 * 0.796) - 1);
  const ease = (factor || DEFAULT_FACTOR) / 1000;
  return { stability, difficulty: clamp(11 - (ease - 1) / growth, 1, 10) };
}

function memoryOf(card: AnkiCard, data: CardData) {
  if (typeof data.s === 'number' && typeof data.d === 'number') return { stability: data.s, difficulty: data.d };
  return memoryFromSm2(card.factor, card.ivl);
}

function lastReviewOf(card: AnkiCard, reviews: AnkiReview[], data: CardData): Date | null {
  const last = Math.max(0, ...reviews.filter(isAnswer).map((r) => r.id));
  if (last > 0) return new Date(last);
  if (data.lrt) return new Date(data.lrt * 1000);
  return isDueInSeconds(card.due) ? null : new Date(dateOfAnkiDay(card.due).getTime() - card.ivl * DAY_MS);
}

/** Estado do card no app a partir do agendamento do Anki. */
export function srsFromAnki(card: AnkiCard, reviews: AnkiReview[], now: Date): SrsState {
  const phase = PHASES[card.type] ?? 'new';
  if (phase === 'new') return newSrsState(now);
  const data = parseCardData(card.data);
  const steps = phase === 'learning' ? STEPS.learning : STEPS.relearning;
  return {
    phase,
    due: isDueInSeconds(card.due) ? new Date(card.due * 1000) : dateOfAnkiDay(card.due),
    ...memoryOf(card, data),
    reps: card.reps,
    lapses: card.lapses,
    scheduledDays: Math.max(0, card.ivl),
    learningStep: phase === 'review' ? 0 : clamp(steps - (card.left % 1000), 0, steps - 1),
    lastReview: lastReviewOf(card, reviews, data),
  };
}

export const isSuspended = (card: AnkiCard) => card.queue === ANKI_QUEUE.suspended;

/** O card foi respondido no app depois da última troca com o Anki? */
export const changedSince = (card: AnkiCard, srs: SrsState) => srs.reps !== card.reps;

/** Agendamento do Anki para o estado atual, sem mexer no que o app não conhece. */
export function ankiFromSrs(base: AnkiCard, srs: SrsState): AnkiCard {
  if (srs.phase === 'new') return base;
  const type = ANKI_TYPE[srs.phase];
  const learning = srs.phase !== 'review';
  const steps = srs.phase === 'learning' ? STEPS.learning : STEPS.relearning;
  const last = srs.lastReview ? toSeconds(srs.lastReview) : base.mod;
  const memory = { s: round(srs.stability, 4), d: round(srs.difficulty, 3), lrt: last };
  return {
    ...base,
    mod: Math.max(base.mod, last),
    type,
    queue: isSuspended(base) ? base.queue : learning ? ANKI_QUEUE.learning : ANKI_QUEUE.review,
    due: learning ? toSeconds(srs.due) : ankiDay(srs.due),
    ivl: srs.scheduledDays,
    factor: base.factor || DEFAULT_FACTOR,
    reps: srs.reps,
    lapses: srs.lapses,
    left: learning ? Math.max(1, steps - srs.learningStep) : 0,
    data: JSON.stringify({ ...parseCardData(base.data), ...memory }),
  };
}

const round = (n: number, digits: number) => Number(n.toFixed(digits));
