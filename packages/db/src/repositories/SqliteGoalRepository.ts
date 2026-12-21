import type { Goal, GoalRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { goalFromRow, goalToRow, type GoalRow } from '../mappers/goal';
import { upsert } from '../sql';

export class SqliteGoalRepository implements GoalRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findAll(): Promise<Goal[]> {
    const rows = await this.db.all<GoalRow>('SELECT * FROM goals ORDER BY position');
    return rows.map(goalFromRow);
  }

  /** Dois comandos: só é atômico dentro da unidade de trabalho. */
  async replaceAll(goals: Goal[]): Promise<void> {
    await this.db.run('DELETE FROM goals', []);
    await upsert(this.db, 'goals', goals.map(goalToRow));
  }
}
