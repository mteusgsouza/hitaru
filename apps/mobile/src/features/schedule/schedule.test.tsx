import type { TrainingPlan, TrainingPlanId } from '@hitaru/core';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import ScheduleScreen from '@/app/schedule';
import { newContext } from '@/testing/renderServiceHook';
import { renderWithServices } from '@/testing/renderWithServices';

const challengeToggle = () => screen.queryByRole('checkbox', { name: 'Aviso dos desafios' });

async function open(challengesEnabled: boolean) {
  const ctx = newContext();
  await ctx.settings.save({ weeklyGoalMinutes: 60, level: 'beginner', challengesEnabled, challengeCount: null });
  await renderWithServices(<ScheduleScreen />, ctx);
  await screen.findByText('Nenhum treino neste dia.');
  await screen.findByRole('checkbox', { name: 'Aviso de sequência' });
}

describe('avisos na Agenda', () => {
  it('com os desafios ligados, dá para escolher o aviso deles', async () => {
    await open(true);
    await waitFor(() => expect(challengeToggle()).toBeTruthy());
  });

  it('com os desafios desligados, o aviso deles não aparece', async () => {
    await open(false);
    expect(challengeToggle()).toBeNull();
  });
});

describe('mudar um treino', () => {
  const plan: TrainingPlan = {
    id: 'p' as TrainingPlanId, name: 'Kanji', deckIds: [], weekdays: [0], time: '19:00', durationMinutes: 20, remindBeforeMinutes: 10,
  };

  async function openPlan() {
    const ctx = newContext();
    await ctx.plans.save(plan);
    await renderWithServices(<ScheduleScreen />, ctx);
    await fireEvent.press(await screen.findByText('Kanji'));
    return ctx;
  }

  it('corrige o horário do mesmo treino', async () => {
    const ctx = await openPlan();
    await fireEvent.changeText(screen.getByLabelText('Horário'), '25:00');
    await fireEvent.press(screen.getByText('Salvar treino'));
    expect(await screen.findByText('Horário inválido. Escreva como 19:30.')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('Horário'), '7h30');
    await fireEvent.press(screen.getByText('Salvar treino'));
    expect(await screen.findByText('07:30')).toBeOnTheScreen();
    expect(await ctx.plans.findAll()).toEqual([{ ...plan, time: '07:30' }]);
  });

  it('apaga depois de confirmar', async () => {
    const ctx = await openPlan();
    await fireEvent.press(screen.getByText('Apagar treino'));
    expect(await ctx.plans.findAll()).toHaveLength(1);
    await fireEvent.press(screen.getByText('Apagar treino para sempre'));
    expect(await screen.findByText('Nenhum treino neste dia.')).toBeOnTheScreen();
    expect(await ctx.plans.findAll()).toEqual([]);
  });
});
