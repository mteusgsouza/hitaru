import type { TrainingPlan, TrainingPlanId, TrainingPlanRepository } from '@hitaru/core';
import type { SqlDatabase } from '../database';
import { trainingPlanFromRow, trainingPlanToRow, type TrainingPlanRow } from '../mappers/trainingPlan';
import { upsert } from '../sql';

export class SqliteTrainingPlanRepository implements TrainingPlanRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findAll(): Promise<TrainingPlan[]> {
    const rows = await this.db.all<TrainingPlanRow>('SELECT * FROM training_plans ORDER BY rowid');
    return rows.map(trainingPlanFromRow);
  }

  save = (plan: TrainingPlan) => upsert(this.db, 'training_plans', [trainingPlanToRow(plan)]);

  delete = (id: TrainingPlanId) => this.db.run('DELETE FROM training_plans WHERE id = ?', [id]);
}
