import type { StudySettings, StudySettingsRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { upsert } from '../sql';

/** Há um só usuário no dispositivo: uma linha. */
const ROW_ID = 'local';

export class SqliteStudySettingsRepository implements StudySettingsRepository {
  constructor(private readonly db: SqlDatabase) {}

  async load(): Promise<StudySettings | null> {
    const [row] = await this.db.all<{ new_per_day: number }>('SELECT * FROM study_settings WHERE id = ?', [ROW_ID]);
    return row ? { newPerDay: row.new_per_day } : null;
  }

  save = ({ newPerDay }: StudySettings) => upsert(this.db, 'study_settings', [{ id: ROW_ID, new_per_day: newPerDay }]);
}
