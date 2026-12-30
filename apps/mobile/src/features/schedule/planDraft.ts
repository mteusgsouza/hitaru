import { normalizeTime, type DeckId, type TrainingPlan, type TrainingPlanId, type Weekday } from '@hitaru/core';

export const REMIND_BEFORE_MINUTES = 10;
export const DURATIONS = [15, 20, 30];

export interface PlanDraft {
  name: string;
  time: string;
  durationMinutes: number;
  weekdays: Weekday[];
  deckIds: DeckId[];
}

export const emptyDraft: PlanDraft = { name: '', time: '19:00', durationMinutes: 20, weekdays: [], deckIds: [] };

export const draftOf = ({ name, time, durationMinutes, weekdays, deckIds }: TrainingPlan): PlanDraft => ({
  name, time, durationMinutes, weekdays, deckIds,
});

export const toggle = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

/** O lembrete é um só para todos os treinos. */
export const remindsOf = (plans: TrainingPlan[]) => plans.some((p) => p.remindBeforeMinutes !== null);

export const withReminder = (plans: TrainingPlan[], on: boolean): TrainingPlan[] =>
  plans.map((plan) => ({ ...plan, remindBeforeMinutes: on ? REMIND_BEFORE_MINUTES : null }));

/** Lança um erro legível quando o formulário está incompleto. */
export function planFromDraft(draft: PlanDraft, id: string, remind: boolean): TrainingPlan {
  if (!draft.name.trim()) throw new Error('Dê um nome ao treino.');
  if (draft.weekdays.length === 0) throw new Error('Escolha pelo menos um dia.');
  return {
    ...draft,
    id: id as TrainingPlanId,
    name: draft.name.trim(),
    time: normalizeTime(draft.time),
    remindBeforeMinutes: remind ? REMIND_BEFORE_MINUTES : null,
  };
}
