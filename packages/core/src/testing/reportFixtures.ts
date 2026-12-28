import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ImmersionEntry } from '../immersion/ImmersionEntry';
import type { MockExamResult } from '../jlpt/MockExam';
import type { ReviewLog } from '../review/ReviewLog';
import type { CapturedPhraseId, CardId, DeckId, ImmersionEntryId, MockExamId } from '../shared/ids';

export const aReviewLog = (reviewedAt: Date, overrides: Partial<ReviewLog> = {}): ReviewLog => ({
  cardId: 'c1' as CardId,
  deckId: 'deck-n5' as DeckId,
  rating: 'good',
  template: 'recognition',
  phaseBefore: 'review',
  durationMs: 30_000,
  reviewedAt,
  ...overrides,
});

export const anEntry = (id: string, consumedAt: Date, overrides: Partial<ImmersionEntry> = {}): ImmersionEntry => ({
  id: id as ImmersionEntryId,
  kind: 'anime',
  title: 'Frieren',
  episode: 1,
  minutes: 24,
  comprehension: 'some',
  joinedChat: false,
  createdAt: consumedAt,
  consumedAt,
  ...overrides,
});

export const aPhrase = (id: string, entryId: string, createdAt: Date): CapturedPhrase => ({
  id: id as CapturedPhraseId,
  entryId: entryId as ImmersionEntryId,
  text: '魔法',
  reading: 'まほう',
  meaning: 'magia',
  timestamp: null,
  noteId: null,
  createdAt,
});

export const anExam = (id: string, takenAt: Date, overrides: Partial<MockExamResult> = {}): MockExamResult => ({
  id: id as MockExamId,
  level: 'N5',
  durationMs: 600_000,
  scores: [{ section: 'language', correct: 7, total: 10 }],
  takenAt,
  ...overrides,
});
