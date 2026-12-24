import { screen, waitFor } from '@testing-library/react-native';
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
