import { weekOf } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { emptyDraft, planFromDraft } from './planDraft';
import { useAgenda } from './useAgenda';

const draft = { ...emptyDraft, name: 'Kanji N5', weekdays: [0 as const] };

async function open() {
  const ctx = newContext();
  const view = await renderServiceHook(useAgenda, ctx);
  await waitFor(() => expect(view.result.current?.sessions).toEqual([]));
  return { ctx, ...view };
}

describe('horário do treino', () => {
  it.each([['7:00', '07:00'], ['19h30', '19:30'], ['8h', '08:00'], [' 19:00 ', '19:00'], ['１９：００', '19:00']])('entende "%s"', (typed, time) => {
    expect(planFromDraft({ ...draft, time: typed }, 'p', false).time).toBe(time);
  });

  it.each(['', '25:00', '19:60', 'abc', '1900'])('recusa "%s"', (typed) => {
    expect(() => planFromDraft({ ...draft, time: typed }, 'p', false)).toThrow('Escreva como 19:30');
  });
});

describe('useAgenda', () => {
  it('a semana vai de segunda a domingo', () => {
    const week = weekOf(new Date(2026, 11, 20));
    expect([week[0]?.getDate(), week[6]?.getDate()]).toEqual([14, 20]);
  });

  it('salva o treino, agenda lembretes e permite desligá-los', async () => {
    const { ctx, result } = await open();
    await act(async () => void (await result.current.savePlan(draft)));
    expect(result.current.sessions).toMatchObject([{ status: 'upcoming' }]);
    const trainings = () => ctx.reminders.scheduled.filter((r) => r.kind === 'training');
    expect(trainings().length).toBeGreaterThan(0);

    await act(async () => result.current.setRemind(false));
    expect(result.current.remind).toBe(false);
    expect(trainings()).toEqual([]);
  });

  it('explica o que falta no formulário', async () => {
    const { result } = await open();
    await act(async () => void (await result.current.savePlan({ ...draft, weekdays: [] })));
    expect(result.current.error).toContain('dia');
    await act(async () => void (await result.current.savePlan({ ...draft, time: '99:00' })));
    expect(result.current.error).toContain('Horário');
  });
});
