import { studyStreak } from '../progress/streak';
import { startOfDay } from '../shared/clock';
import { addDays, startOfWeek, weekId } from '../shared/week';
import type { Reminder } from './ReminderScheduler';
import { nextOccurrences, type TrainingPlan } from './TrainingPlan';

/** O iOS guarda no máximo 64 avisos pendentes por app. */
export const MAX_REMINDERS = 60;
/** Quantos treinos à frente agendar por plano; a lista é refeita sempre que o app é usado. */
const TRAININGS_AHEAD = 14;
const CHALLENGE_WEEKS_AHEAD = 3;
const STREAK_HOUR = 21;
const CHALLENGE_HOUR = 20;
/** Dias depois da segunda-feira. */
const FRIDAY = 4;

function at(day: Date, hour: number): Date {
  const date = startOfDay(day);
  date.setHours(hour);
  return date;
}

export function trainingReminders(plan: TrainingPlan, now: Date): Reminder[] {
  const before = plan.remindBeforeMinutes;
  if (before === null) return [];
  return nextOccurrences(plan, now, TRAININGS_AHEAD).map((start) => ({
    id: `training:${plan.id}:${start.getTime()}`,
    kind: 'training',
    fireAt: new Date(start.getTime() - before * 60_000),
    title: plan.name,
    body: `Seu treino começa em ${before} min e dura ${plan.durationMinutes} min.`,
  }));
}

/** Um só: hoje, se ainda não houve atividade, ou amanhã. Sem sequência não há o que perder. */
export function streakReminder(activityDates: Date[], now: Date): Reminder[] {
  const streak = studyStreak(activityDates, now);
  if (streak === 0) return [];
  const today = startOfDay(now);
  const activeToday = activityDates.some((d) => d >= today);
  return [{
    id: 'streak',
    kind: 'streak',
    fireAt: at(activeToday ? addDays(now, 1) : now, STREAK_HOUR),
    title: streak === 1 ? 'Um dia de sequência' : `${streak} dias seguidos`,
    body: 'Ainda dá tempo: estude um card ou registre algo no diário para manter.',
  }];
}

/** Nas próximas semanas o desafio ainda nem foi sorteado: sempre falta. */
export function challengeReminders(doneThisWeek: boolean, now: Date): Reminder[] {
  return Array.from({ length: CHALLENGE_WEEKS_AHEAD }, (_, week): Reminder => {
    const monday = addDays(startOfWeek(now), week * 7);
    return {
      id: `challenge:${weekId(monday)}`,
      kind: 'challenge',
      fireAt: at(addDays(monday, FRIDAY), CHALLENGE_HOUR),
      title: 'Desafios da semana',
      body: 'Falta pouco para a semana acabar. Que tal terminar seus desafios?',
    };
  }).slice(doneThisWeek ? 1 : 0);
}

/** Só o que ainda vai acontecer, do mais próximo ao mais distante, dentro do limite do sistema. */
export const upcoming = (reminders: Reminder[], now: Date): Reminder[] =>
  reminders
    .filter((r) => r.fireAt > now)
    .sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime())
    .slice(0, MAX_REMINDERS);
