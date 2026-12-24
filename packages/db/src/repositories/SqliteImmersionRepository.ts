import type { ImmersionEntry, ImmersionEntryId, ImmersionRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { entryFromRow, entryToRow, type ImmersionEntryRow } from '../mappers/immersionEntry';
import { upsert } from '../sql';

export class SqliteImmersionRepository implements ImmersionRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findById(id: ImmersionEntryId): Promise<ImmersionEntry | null> {
    const [row] = await this.db.all<ImmersionEntryRow>('SELECT * FROM immersion_entries WHERE id = ?', [id]);
    return row ? entryFromRow(row) : null;
  }

  async findAll(): Promise<ImmersionEntry[]> {
    const rows = await this.db.all<ImmersionEntryRow>('SELECT * FROM immersion_entries ORDER BY rowid');
    return rows.map(entryFromRow);
  }

  save = (entry: ImmersionEntry) => upsert(this.db, 'immersion_entries', [entryToRow(entry)]);

  delete = (id: ImmersionEntryId) => this.db.run('DELETE FROM immersion_entries WHERE id = ?', [id]);
}
