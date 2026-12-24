import type { ReminderSettings, ReminderSettingsRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { upsert } from '../sql';

interface ReminderSettingsRow {
  streak: number;
  challenge: number;
}

/** Há um só usuário no dispositivo: uma linha. */
const ROW_ID = 'local';

export class SqliteReminderSettingsRepository implements ReminderSettingsRepository {
  constructor(private readonly db: SqlDatabase) {}

  async load(): Promise<ReminderSettings | null> {
    const [row] = await this.db.all<ReminderSettingsRow>('SELECT * FROM device_reminders WHERE id = ?', [ROW_ID]);
    return row ? { streak: row.streak === 1, challenge: row.challenge === 1 } : null;
  }

  save = ({ streak, challenge }: ReminderSettings) =>
    upsert(this.db, 'device_reminders', [{ id: ROW_ID, streak: Number(streak), challenge: Number(challenge) }]);
}
