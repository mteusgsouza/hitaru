import type { TrainingPlan, TrainingPlanId } from '@hitaru/core';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import SettingsScreen from '@/app/settings';
import { newContext } from '@/testing/renderServiceHook';
import { renderWithServices } from '@/testing/renderWithServices';

const plan: TrainingPlan = {
  id: 'plan-1' as TrainingPlanId, name: 'Kanji', deckIds: [], weekdays: [1], time: '19:00', durationMinutes: 20, remindBeforeMinutes: null,
};

const open = async (ctx = newContext()) => {
  await renderWithServices(<SettingsScreen />, ctx);
  await screen.findByText('Desafios da semana');
  return ctx;
};

describe('Configurações', () => {
  it('muda a meta e os desafios, e guarda', async () => {
    const ctx = await open();
    await fireEvent.press(screen.getByRole('button', { name: '2h' }));
    await waitFor(async () => expect(await ctx.settings.load()).toMatchObject({ weeklyGoalMinutes: 120 }));

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Desafios da semana' }));
    await waitFor(async () => expect(await ctx.settings.load()).toMatchObject({ weeklyGoalMinutes: 120, challengesEnabled: false }));
    // Sem desafios, não há aviso deles para ligar.
    await waitFor(() => expect(screen.queryByRole('checkbox', { name: 'Aviso dos desafios' })).toBeNull());
  });

  it('muda quantos cards novos por dia, para todos os decks', async () => {
    const ctx = await open();
    await waitFor(() => expect(screen.getByRole('button', { name: '10 cards' })).toBeSelected());
    await fireEvent.press(screen.getByRole('button', { name: '20 cards' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '20 cards' })).toBeSelected());
    expect(await ctx.studySettings.load()).toEqual({ newPerDay: 20 });
  });

  it('mostra a meta que veio do onboarding, fora das prontas', async () => {
    const ctx = newContext();
    await ctx.settings.save({ weeklyGoalMinutes: 210, level: 'beginner', challengesEnabled: true, challengeCount: null });
    await open(ctx);
    expect(screen.getByRole('button', { name: '3h 30' })).toBeSelected();
  });

  it('liga o lembrete dos treinos que já existem', async () => {
    const ctx = newContext();
    await ctx.plans.save(plan);
    await open(ctx);
    await screen.findByRole('checkbox', { name: 'Avisar 10 min antes de cada treino' });
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Avisar 10 min antes de cada treino' }));
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Avisar 10 min antes de cada treino' })).toBeChecked());
    expect(await ctx.plans.findAll()).toMatchObject([{ remindBeforeMinutes: 10 }]);
  });

  it('onde não há notificações nem treinos, não mostra lembretes', async () => {
    const ctx = newContext();
    ctx.reminders.supported = false;
    await open(ctx);
    expect(screen.queryByText('Lembretes')).toBeNull();
  });

  it('troca o tema e leva às outras telas', async () => {
    await open();
    await fireEvent.press(screen.getByRole('button', { name: 'Escuro' }));
    expect(screen.getByRole('button', { name: 'Escuro' })).toBeSelected();

    await fireEvent.press(screen.getByText('Objetivos'));
    await fireEvent.press(screen.getByText('Créditos'));
    expect(jest.mocked(router.push).mock.calls).toEqual([['/goals'], ['/credits']]);
  });
});
