import type { CardTemplate, DeckId, ReviewLog, ReviewLogRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { reviewLogFromRow, reviewLogToRow, type ReviewLogRow } from '../mappers/reviewLog';
import { inList, insert, listParam } from '../sql';

export class SqliteReviewLogRepository implements ReviewLogRepository {
  constructor(private readonly db: SqlDatabase) {}

  append = (log: ReviewLog) => this.appendMany([log]);

  appendMany = (logs: ReviewLog[]) => insert(this.db, 'review_logs', logs.map(reviewLogToRow));

  async findByDeck(deckId: DeckId): Promise<ReviewLog[]> {
    const rows = await this.db.all<ReviewLogRow>('SELECT * FROM review_logs WHERE deck_id = ? ORDER BY rowid', [deckId]);
    return rows.map(reviewLogFromRow);
  }

  async listSince(since: Date): Promise<ReviewLog[]> {
    const sql = 'SELECT * FROM review_logs WHERE reviewed_at >= ? ORDER BY rowid';
    const rows = await this.db.all<ReviewLogRow>(sql, [since.getTime()]);
    return rows.map(reviewLogFromRow);
  }

  async countNewIntroduced(deckIds: DeckId[], since: Date, template?: CardTemplate): Promise<number> {
    const [row] = await this.db.all<{ total: number }>(
      `SELECT COUNT(*) AS total FROM review_logs
       WHERE ${inList('deck_id')} AND phase_before = 'new' AND reviewed_at >= ?
       ${template ? 'AND template = ?' : ''}`,
      [listParam(deckIds), since.getTime(), ...(template ? [template] : [])],
    );
    return row?.total ?? 0;
  }
}
