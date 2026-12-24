import type { CardId, CardTemplate, DeckId, Rating, ReviewLog, SrsPhase } from '@hitaru/core';

export interface ReviewLogRow {
  card_id: string;
  deck_id: string;
  rating: string;
  template: string;
  phase_before: string;
  reviewed_at: number;
  duration_ms: number;
  interval_ms: number | null;
}

export function reviewLogToRow(log: ReviewLog): ReviewLogRow {
  return {
    card_id: log.cardId,
    deck_id: log.deckId,
    rating: log.rating,
    template: log.template,
    phase_before: log.phaseBefore,
    reviewed_at: log.reviewedAt.getTime(),
    duration_ms: log.durationMs,
    interval_ms: log.intervalMs ?? null,
  };
}

export function reviewLogFromRow(row: ReviewLogRow): ReviewLog {
  return {
    cardId: row.card_id as CardId,
    deckId: row.deck_id as DeckId,
    rating: row.rating as Rating,
    template: row.template as CardTemplate,
    phaseBefore: row.phase_before as SrsPhase,
    reviewedAt: new Date(row.reviewed_at),
    durationMs: row.duration_ms,
    ...(row.interval_ms === null ? {} : { intervalMs: row.interval_ms }),
  };
}
