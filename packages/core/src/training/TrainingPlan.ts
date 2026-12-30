import type { DeckId, TrainingPlanId } from '../shared/ids';
import { halfWidth } from '../shared/typed';

/** 0 = domingo ... 6 = sábado (igual a Date#getDay). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Um treino recorrente: "Kanji N5, seg/qua/sex às 19:00, 20 min". */
export interface TrainingPlan {
  id: TrainingPlanId;
  name: string;
  deckIds: DeckId[];
  weekdays: Weekday[];
  /** Horário local no formato HH:mm. */
  time: string;
  durationMinutes: number;
  /** Minutos de antecedência do lembrete; null = sem lembrete. */
  remindBeforeMinutes: number | null;
}

export function parseTime(time: string): { hours: number; minutes: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) throw new RangeError('Horário inválido. Escreva como 19:30.');
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

/** O horário como a pessoa digita ("7:00", "19h30", "１９：００") no formato HH:mm. */
export function normalizeTime(typed: string): string {
  const time = halfWidth(typed).trim().replace(/^(\d{1,2})h(\d{2})?$/i, (_, hours: string, minutes = '00') => `${hours}:${minutes}`);
  const padded = time.replace(/^(\d):/, '0$1:');
  parseTime(padded);
  return padded;
}

/** Próximas `count` ocorrências do plano a partir de `from` (exclusivo). */
export function nextOccurrences(plan: TrainingPlan, from: Date, count: number): Date[] {
  if (plan.weekdays.length === 0 || count <= 0) return [];
  const { hours, minutes } = parseTime(plan.time);
  const result: Date[] = [];
  const cursor = new Date(from);
  cursor.setHours(hours, minutes, 0, 0);

  while (result.length < count) {
    const isPlannedDay = plan.weekdays.includes(cursor.getDay() as Weekday);
    if (isPlannedDay && cursor.getTime() > from.getTime()) result.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

export function occursOn(plan: TrainingPlan, day: Date): boolean {
  return plan.weekdays.includes(day.getDay() as Weekday);
}

/** Data e hora de início do plano num dia específico. */
export function startOn(plan: TrainingPlan, day: Date): Date {
  const { hours, minutes } = parseTime(plan.time);
  const start = new Date(day);
  start.setHours(hours, minutes, 0, 0);
  return start;
}
