import type { JlptLevel, MockExamId, MockExamResult, SectionScore } from '@hitaru/core';

export interface MockExamRow {
  id: string;
  level: string;
  taken_at: number;
  scores: string;
  duration_ms: number | null;
}

export const mockExamToRow = (result: MockExamResult): MockExamRow => ({
  id: result.id,
  level: result.level,
  taken_at: result.takenAt.getTime(),
  scores: JSON.stringify(result.scores),
  duration_ms: result.durationMs,
});

export const mockExamFromRow = (row: MockExamRow): MockExamResult => ({
  id: row.id as MockExamId,
  level: row.level as JlptLevel,
  takenAt: new Date(row.taken_at),
  durationMs: row.duration_ms,
  scores: JSON.parse(row.scores) as SectionScore[],
});
