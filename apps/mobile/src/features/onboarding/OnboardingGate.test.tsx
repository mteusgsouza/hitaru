import type { Cloud } from '@hitaru/core';
import { ThemeProvider } from '@hitaru/ui';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ServicesProvider } from '@/di/ServicesProvider';
import { newContext } from '@/testing/renderServiceHook';
import { OnboardingGate } from './OnboardingGate';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

function renderGate(ctx: Omit<ReturnType<typeof newContext>, 'cloud'> & { cloud: Cloud | null }) {
  const createAdapters = async () => ctx;
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <ServicesProvider createAdapters={createAdapters} clock={ctx.clock}>
          <OnboardingGate>
            <Text>app</Text>
          </OnboardingGate>
        </ServicesProvider>
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

describe('OnboardingGate', () => {
  it('pergunta uma vez, grava as respostas e libera o app', async () => {
    const ctx = newContext();
    await renderGate(ctx);
    await fireEvent.press(await screen.findByText('Usar sem conta'));
    await fireEvent.press(screen.getByText('Pré-intermediário'));
    await fireEvent.press(screen.getByText('Continuar'));
    await fireEvent.press(screen.getByText('Passar no JLPT'));
    await fireEvent.press(screen.getByText('20 min'));
    await fireEvent.press(screen.getByText('Começar a estudar'));

    expect(await screen.findByText('app')).toBeOnTheScreen();
    expect(await ctx.goals.findAll()).toEqual([{ kind: 'jlpt', level: 'N3', targetDate: null }]);
    expect((await ctx.settings.load())?.weeklyGoalMinutes).toBe(140);
  });

  it('num build sem servidor não fala em conta, e pular libera o app', async () => {
    const ctx = { ...newContext(), cloud: null };
    await renderGate(ctx);
    await fireEvent.press(await screen.findByText('Pular'));
    await waitFor(() => expect(screen.getByText('app')).toBeOnTheScreen());
    expect((await ctx.learner.load())?.declaredLevel).toBeNull();
  });

  const fill = async () => {
    await fireEvent.changeText(await screen.findByLabelText('E-mail'), 'ana@exemplo.com');
    await fireEvent.changeText(screen.getByLabelText('Senha'), 'mergulho-1');
  };

  it('criar conta segue para as perguntas, sem voltar ao cadastro', async () => {
    const ctx = newContext();
    await renderGate(ctx);
    await fill();
    await fireEvent.press(screen.getByText('Criar conta'));
    expect(await screen.findByText('Pré-intermediário')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Voltar')).toBeNull();
    expect((await ctx.syncStore.state()).accountId).not.toBeNull();
  });

  it('quem já respondeu em outro aparelho entra direto no app', async () => {
    const ctx = newContext();
    await ctx.cloud.auth.signUp({ email: 'ana@exemplo.com', password: 'mergulho-1' });
    await ctx.cloud.auth.signOut();
    ctx.syncStore.finish = () => ctx.learner.save({ declaredLevel: 'n4', onboardedAt: new Date(0) });
    await renderGate(ctx);
    await fireEvent.press(await screen.findByText('Já tenho conta'));
    await fill();
    await fireEvent.press(screen.getByText('Entrar'));
    expect(await screen.findByText('app')).toBeOnTheScreen();
  });
});
