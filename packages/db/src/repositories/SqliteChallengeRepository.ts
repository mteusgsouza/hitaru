import type { ChallengeRepository, WeeklyChallenge } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { challengeFromRow, challengeToRow, type WeeklyChallengeRow } from '../mappers/weeklyChallenge';
import { upsert } from '../sql';

export class SqliteChallengeRepository implements ChallengeRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findByWeek(week: string): Promise<WeeklyChallenge[]> {
    const sql = 'SELECT * FROM weekly_challenges WHERE week = ? ORDER BY position';
    const rows = await this.db.all<WeeklyChallengeRow>(sql, [week]);
    return rows.map(challengeFromRow);
  }

  async findAll(): Promise<WeeklyChallenge[]> {
    const rows = await this.db.all<WeeklyChallengeRow>('SELECT * FROM weekly_challenges ORDER BY week, position');
    return rows.map(challengeFromRow);
  }

  saveMany = (challenges: WeeklyChallenge[]) =>
    upsert(this.db, 'weekly_challenges', challenges.map(challengeToRow));
}
