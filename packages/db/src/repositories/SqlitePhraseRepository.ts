import type { CapturedPhrase, CapturedPhraseId, ImmersionEntryId, PhraseRepository } from '@hitaru/core';
import type { SqlDatabase, SqlValue } from '../database';
import { phraseFromRow, phraseToRow, type CapturedPhraseRow } from '../mappers/capturedPhrase';
import { deleteByIds, upsert } from '../sql';

export class SqlitePhraseRepository implements PhraseRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findById(id: CapturedPhraseId): Promise<CapturedPhrase | null> {
    const [phrase] = await this.select('WHERE id = ?', [id]);
    return phrase ?? null;
  }

  findByEntry = (entryId: ImmersionEntryId) => this.select('WHERE entry_id = ?', [entryId]);

  findAll = () => this.select('', []);

  saveMany = (phrases: CapturedPhrase[]) => upsert(this.db, 'captured_phrases', phrases.map(phraseToRow));

  deleteMany = (ids: CapturedPhraseId[]) => deleteByIds(this.db, 'captured_phrases', ids);

  private async select(where: string, params: SqlValue[]): Promise<CapturedPhrase[]> {
    const sql = `SELECT * FROM captured_phrases ${where} ORDER BY rowid`;
    const rows = await this.db.all<CapturedPhraseRow>(sql, params);
    return rows.map(phraseFromRow);
  }
}
