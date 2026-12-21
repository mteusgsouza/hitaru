import { describe, expect, it } from 'vitest';
import type { DeckId, TrainingPlanId } from '../shared/ids';
import { nextOccurrences, parseTime, type TrainingPlan } from './TrainingPlan';

const base: TrainingPlan = {
  id: 'p' as TrainingPlanId,
  name: 'Treino',
  deckIds: ['d' as DeckId],
  weekdays: [0],
  time: '07:30',
  durationMinutes: 15,
  remindBeforeMinutes: null,
};

describe('TrainingPlan', () => {
  it('rejeita horários inválidos', () => {
    expect(() => parseTime('25:00')).toThrow(RangeError);
    expect(parseTime('07:05')).toEqual({ hours: 7, minutes: 5 });
  });

  it('não inclui o horário de hoje se já passou', () => {
    const sundayAfterTraining = new Date(2026, 11, 20, 8, 0);
    const [next] = nextOccurrences(base, sundayAfterTraining, 1);
    expect(next).toEqual(new Date(2026, 11, 27, 7, 30));
  });

  it('inclui hoje quando o horário ainda não chegou', () => {
    const sundayEarly = new Date(2026, 11, 20, 6, 0);
    expect(nextOccurrences(base, sundayEarly, 1)[0]).toEqual(new Date(2026, 11, 20, 7, 30));
  });

  it('retorna vazio sem dias da semana', () => {
    expect(nextOccurrences({ ...base, weekdays: [] }, new Date(), 5)).toEqual([]);
  });
});
