import type { DeckId, TrainingPlan, TrainingPlanId, Weekday } from '@hitaru/core';

export interface TrainingPlanRow {
  id: string;
  name: string;
  deck_ids: string;
  weekdays: string;
  time: string;
  duration_minutes: number;
  remind_before_minutes: number | null;
}

export function trainingPlanToRow(plan: TrainingPlan): TrainingPlanRow {
  return {
    id: plan.id,
    name: plan.name,
    deck_ids: JSON.stringify(plan.deckIds),
    weekdays: JSON.stringify(plan.weekdays),
    time: plan.time,
    duration_minutes: plan.durationMinutes,
    remind_before_minutes: plan.remindBeforeMinutes,
  };
}

export function trainingPlanFromRow(row: TrainingPlanRow): TrainingPlan {
  return {
    id: row.id as TrainingPlanId,
    name: row.name,
    deckIds: JSON.parse(row.deck_ids) as DeckId[],
    weekdays: JSON.parse(row.weekdays) as Weekday[],
    time: row.time,
    durationMinutes: row.duration_minutes,
    remindBeforeMinutes: row.remind_before_minutes,
  };
}
