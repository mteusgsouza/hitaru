import type { JlptLevel, MockExamRepository, MockExamResult } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { mockExamFromRow, mockExamToRow, type MockExamRow } from '../mappers/mockExam';
import { upsert } from '../sql';

export class SqliteMockExamRepository implements MockExamRepository {
  constructor(private readonly db: SqlDatabase) {}

  save = (result: MockExamResult) => upsert(this.db, 'mock_exams', [mockExamToRow(result)]);

  async findByLevel(level: JlptLevel): Promise<MockExamResult[]> {
    const sql = 'SELECT * FROM mock_exams WHERE level = ? ORDER BY taken_at DESC';
    const rows = await this.db.all<MockExamRow>(sql, [level]);
    return rows.map(mockExamFromRow);
  }

  async findAll(): Promise<MockExamResult[]> {
    const rows = await this.db.all<MockExamRow>('SELECT * FROM mock_exams ORDER BY taken_at DESC');
    return rows.map(mockExamFromRow);
  }
}
