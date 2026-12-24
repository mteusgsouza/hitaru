import type { Card } from '../cards/Card';
import { RATINGS } from '../review/Rating';
import type { ReviewLog } from '../review/ReviewLog';
import type { SrsPhase, SrsState } from '../review/SrsState';
import type { AnkiReview } from './AnkiPackage';
import { isAnswer } from './schedule';

const DAY_MS = 86_400_000;
/** Folga entre o envio de uma resposta ao AnkiDroid e a hora que ele grava. */
const ECHO_MS = 5000;

const PHASE_OF_TYPE: readonly SrsPhase[] = ['learning', 'review', 'relearning', 'review'];
const TYPE_OF_PHASE: Record<SrsPhase, number> = { new: 0, learning: 0, review: 1, relearning: 2 };

const intervalMs = (ivl: number) => (ivl < 0 ? -ivl * 1000 : ivl * DAY_MS);

/** Dias inteiros ou, abaixo de um dia, segundos negativos. */
const ankiInterval = (ms: number) => (ms < DAY_MS ? -Math.max(1, Math.round(ms / 1000)) : Math.round(ms / DAY_MS));

/** Respostas do outro lado que este ainda não conhece. */
export function unknownReviews(reviews: AnkiReview[], known: AnkiReview[], logs: ReviewLog[] = []): AnkiReview[] {
  const ids = new Set([...known.map((r) => r.id), ...logs.map((l) => l.reviewedAt.getTime())]);
  const sent = known.filter((r) => r.sentAt);
  const isEcho = (r: AnkiReview) => sent.some((s) => s.ease === r.ease && Math.abs(s.sentAt! - r.id) < ECHO_MS);
  return reviews.filter((r) => !ids.has(r.id) && !isEcho(r));
}

/** Histórico do app a partir do `revlog`. `isFirst` = o card ainda não tinha respostas aqui. */
export function logsFromAnki(reviews: AnkiReview[], card: Card, isFirst: boolean): ReviewLog[] {
  const answers = reviews.filter(isAnswer).sort((a, b) => a.id - b.id);
  return answers.map((review, i) => ({
    cardId: card.id,
    deckId: card.deckId,
    rating: RATINGS[review.ease - 1]!,
    template: card.template,
    phaseBefore: i === 0 && isFirst && review.type === 0 ? 'new' : PHASE_OF_TYPE[review.type]!,
    reviewedAt: new Date(review.id),
    durationMs: review.time,
    intervalMs: intervalMs(review.ivl),
  }));
}

/** No FSRS o Anki guarda a dificuldade (1 a 10) nesta coluna, na escala de 100 a 1100. */
const factorOf = (srs: SrsState) => Math.round(((srs.difficulty - 1) / 9) * 1000) + 100;

/** Linhas do `revlog` para as respostas dadas no app que o Anki ainda não tem. */
export function reviewsFromLogs(logs: ReviewLog[], cardId: number, known: AnkiReview[], srs: SrsState): AnkiReview[] {
  const ids = new Set(known.map((r) => r.id));
  const sorted = [...logs].sort((a, b) => a.reviewedAt.getTime() - b.reviewedAt.getTime());
  let lastIvl = 0;
  return sorted.flatMap((log, i): AnkiReview[] => {
    const id = log.reviewedAt.getTime();
    // Respostas antigas não guardavam o intervalo: vale o tempo até a resposta seguinte.
    const next = sorted[i + 1]?.reviewedAt ?? srs.due;
    const ivl = ankiInterval(log.intervalMs ?? next.getTime() - id);
    const review = {
      id,
      cardId,
      ease: RATINGS.indexOf(log.rating) + 1,
      ivl,
      lastIvl,
      factor: factorOf(srs),
      time: log.durationMs,
      type: TYPE_OF_PHASE[log.phaseBefore],
    };
    lastIvl = ivl;
    return ids.has(id) ? [] : [review];
  });
}
