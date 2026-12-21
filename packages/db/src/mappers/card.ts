import type { Card, CardId, CardTemplate, DeckId, NoteId, SrsPhase } from '@hitaru/core';

export interface CardRow {
  id: string;
  note_id: string;
  deck_id: string;
  template: string;
  phase: string;
  due: number;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  scheduled_days: number;
  learning_step: number;
  last_review: number | null;
  suspended: number;
}

export function cardToRow({ srs, ...card }: Card): CardRow {
  return {
    id: card.id,
    note_id: card.noteId,
    deck_id: card.deckId,
    template: card.template,
    phase: srs.phase,
    due: srs.due.getTime(),
    stability: srs.stability,
    difficulty: srs.difficulty,
    reps: srs.reps,
    lapses: srs.lapses,
    scheduled_days: srs.scheduledDays,
    learning_step: srs.learningStep,
    last_review: srs.lastReview?.getTime() ?? null,
    suspended: card.suspended ? 1 : 0,
  };
}

export function cardFromRow(row: CardRow): Card {
  return {
    id: row.id as CardId,
    noteId: row.note_id as NoteId,
    deckId: row.deck_id as DeckId,
    template: row.template as CardTemplate,
    srs: {
      phase: row.phase as SrsPhase,
      due: new Date(row.due),
      stability: row.stability,
      difficulty: row.difficulty,
      reps: row.reps,
      lapses: row.lapses,
      scheduledDays: row.scheduled_days,
      learningStep: row.learning_step,
      lastReview: row.last_review === null ? null : new Date(row.last_review),
    },
    suspended: row.suspended === 1,
  };
}
