import type { Rating as CoreRating, SrsPhase, SrsState } from '@hitaru/core';
import { Rating, type DefaultSchedulerCard, type Grade } from 'ts-fsrs';

export type FsrsCard = DefaultSchedulerCard<'FSRS-6'>;

const PHASE_TO_STATE = { new: 0, learning: 1, review: 2, relearning: 3 } as const;
const STATE_TO_PHASE: readonly SrsPhase[] = ['new', 'learning', 'review', 'relearning'];

export const RATING_TO_GRADE: Record<CoreRating, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

function scheduleStatusOf(phase: SrsPhase): FsrsCard['scheduleStatus'] {
  if (phase === 'new' || phase === 'review') return phase;
  return 'learning';
}

export function toFsrsCard(state: SrsState, cardId = 'card'): FsrsCard {
  return {
    cardId,
    state: PHASE_TO_STATE[state.phase],
    scheduleStatus: scheduleStatusOf(state.phase),
    dueAt: state.due,
    lastReviewAt: state.lastReview,
    stability: state.stability,
    difficulty: state.difficulty,
    reps: state.reps,
    lapses: state.lapses,
    scheduledDays: state.scheduledDays,
    learningStep: state.learningStep,
  } as FsrsCard;
}

export function fromFsrsCard(card: FsrsCard): SrsState {
  return {
    phase: STATE_TO_PHASE[card.state] ?? 'new',
    due: card.dueAt,
    lastReview: card.lastReviewAt,
    stability: card.stability,
    difficulty: card.difficulty,
    reps: card.reps,
    lapses: card.lapses,
    scheduledDays: card.scheduledDays,
    learningStep: card.learningStep,
  };
}
