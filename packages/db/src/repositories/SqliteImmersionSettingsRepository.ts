import type { ImmersionSettings, ImmersionSettingsRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import {
  SETTINGS_ROW_ID,
  settingsFromRow,
  settingsToRow,
  type ImmersionSettingsRow,
} from '../mappers/immersionSettings';
import { upsert } from '../sql';

export class SqliteImmersionSettingsRepository implements ImmersionSettingsRepository {
  constructor(private readonly db: SqlDatabase) {}

  async load(): Promise<ImmersionSettings | null> {
    const sql = 'SELECT * FROM immersion_settings WHERE id = ?';
    const [row] = await this.db.all<ImmersionSettingsRow>(sql, [SETTINGS_ROW_ID]);
    return row ? settingsFromRow(row) : null;
  }

  save = (settings: ImmersionSettings) => upsert(this.db, 'immersion_settings', [settingsToRow(settings)]);
}
