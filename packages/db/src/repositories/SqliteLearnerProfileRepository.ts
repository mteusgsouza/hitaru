import type { LearnerProfile, LearnerProfileRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import {
  learnerProfileFromRow,
  learnerProfileToRow,
  PROFILE_ROW_ID,
  type LearnerProfileRow,
} from '../mappers/learnerProfile';
import { upsert } from '../sql';

export class SqliteLearnerProfileRepository implements LearnerProfileRepository {
  constructor(private readonly db: SqlDatabase) {}

  async load(): Promise<LearnerProfile | null> {
    const sql = 'SELECT * FROM learner_profile WHERE id = ?';
    const [row] = await this.db.all<LearnerProfileRow>(sql, [PROFILE_ROW_ID]);
    return row ? learnerProfileFromRow(row) : null;
  }

  save = (profile: LearnerProfile) => upsert(this.db, 'learner_profile', [learnerProfileToRow(profile)]);
}
