import type { CardId, CardTemplate, DeckId, ReviewLog, ReviewLogRepository, StudyMoment } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { reviewLogFromRow, reviewLogToRow, type ReviewLogRow } from '../mappers/reviewLog';
import { inList, insert, listParam } from '../sql';

/** Sem o `id`, que só o sync usa: o histórico inteiro tem dezenas de milhares de linhas. */
const COLUMNS = 'card_id, deck_id, rating, template, phase_before, reviewed_at, duration_ms, interval_ms';

/** Todo fuso começa o dia num múltiplo de 15 minutos. */
const QUARTER_HOUR = 15 * 60_000;

export class SqliteReviewLogRepository implements ReviewLogRepository {
  constructor(private readonly db: SqlDatabase) {}

  append = (log: ReviewLog) => this.appendMany([log]);

  appendMany = (logs: ReviewLog[]) => insert(this.db, 'review_logs', logs.map(reviewLogToRow));

  async findByDeck(deckId: DeckId): Promise<ReviewLog[]> {
    const rows = await this.db.all<ReviewLogRow>('SELECT * FROM review_logs WHERE deck_id = ? ORDER BY rowid', [deckId]);
    return rows.map(reviewLogFromRow);
  }

  async listSince(since: Date, until?: Date): Promise<ReviewLog[]> {
    // `+rowid`: sem ele o SQLite varre a tabela inteira na ordem do rowid em vez de usar o índice por data.
    const sql = `SELECT ${COLUMNS} FROM review_logs WHERE reviewed_at >= ? AND reviewed_at < ? ORDER BY +rowid`;
    const rows = await this.db.all<ReviewLogRow>(sql, [since.getTime(), until?.getTime() ?? Number.MAX_SAFE_INTEGER]);
    return rows.map(reviewLogFromRow);
  }

  async findByCards(cardIds: CardId[]): Promise<ReviewLog[]> {
    const sql = `SELECT ${COLUMNS} FROM review_logs WHERE ${inList('card_id')} ORDER BY rowid`;
    const rows = await this.db.all<ReviewLogRow>(sql, [listParam(cardIds)]);
    return rows.map(reviewLogFromRow);
  }

  async studyMoments(): Promise<StudyMoment[]> {
    const rows = await this.db.all<{ template: string; at: number }>(
      `SELECT template, MIN(reviewed_at) AS at FROM review_logs GROUP BY template, reviewed_at / ${QUARTER_HOUR}`,
    );
    return rows.map(({ template, at }) => ({ template: template as CardTemplate, at: new Date(at) }));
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
