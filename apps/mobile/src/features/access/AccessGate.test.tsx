import type { TestContext } from '@hitaru/core/testing';
import type { Cloud } from '@hitaru/core';
import { SEA_MOTION, ThemeProvider } from '@hitaru/ui';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ServicesProvider } from '@/di/ServicesProvider';
import { useAccount } from '@/features/account/useAccount';
import { newContext } from '@/testing/renderServiceHook';
import { AccessGate } from './AccessGate';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };

function App() {
  const { leave } = useAccount();
  return <Text onPress={() => void leave()}>app</Text>;
}

function renderGate(ctx: Omit<TestContext, 'cloud'> & { cloud: Cloud | null }) {
  const createAdapters = async () => ctx;
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <ServicesProvider createAdapters={createAdapters} clock={ctx.clock}>
          <AccessGate>
            <App />
          </AccessGate>
        </ServicesProvider>
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

/** Quem acaba de entrar espera a água cobrir a tela antes de ver o app. */
const findAppAfterDive = () => screen.findByText('app', {}, { timeout: SEA_MOTION.flood + 2000 });

const required = () => ({ ...newContext(), guestAccess: false });

it('com conta obrigatória, não há como seguir sem ela: cadastro, código e app', async () => {
  const ctx = required();
  ctx.cloud.server.confirmEmail = true;
  await renderGate(ctx);
  await fireEvent.press(await screen.findByText('Criar conta'));
  await fireEvent.changeText(screen.getByLabelText('E-mail'), ana.email);
  await fireEvent.changeText(screen.getByLabelText('Senha'), ana.password);
  await fireEvent.press(screen.getByText('Continuar'));
  await screen.findByText('Digite o código');
  expect(screen.queryByText(/sem conta/)).toBeNull();
  expect(screen.getByText('Reenviar em 1:00')).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Código de 6 dígitos'), '123 456');
  await fireEvent.press(screen.getByText('Confirmar'));
  expect(await findAppAfterDive()).toBeOnTheScreen();
});

it('quem já usava sem conta sabe que o progresso vai junto', async () => {
  const ctx = required();
  await ctx.learner.save({ declaredLevel: null, onboardedAt: new Date(0) });
  await renderGate(ctx);
  await fireEvent.press(await screen.findByText('Criar conta'));
  expect(screen.getByText(/O que você já fez aqui vai junto/)).toBeOnTheScreen();
});

it('sem internet abre para quem já entrou, e sair fecha o app e volta para Hoje', async () => {
  const ctx = required();
  await ctx.cloud.auth.signUp(ana);
  ctx.cloud.server.offline = true;
  await renderGate(ctx);
  const app = await screen.findByText('app');
  await act(async () => void (await fireEvent.press(app)));
  expect(await screen.findByText('Criar conta')).toBeOnTheScreen();
  expect(router.replace).toHaveBeenCalledWith('/');
});

it('onde é permitido, dá para seguir sem conta', async () => {
  await renderGate(newContext());
  await fireEvent.press(await screen.findByText('Continuar sem conta'));
  expect(await findAppAfterDive()).toBeOnTheScreen();
});

it('quem sai da conta não continua no app, nem onde dá para usar sem conta', async () => {
  const ctx = newContext();
  await renderGate(ctx);
  // Começou sem conta e só depois criou uma: ter escolhido seguir sem ela não vale mais ao sair.
  await fireEvent.press(await screen.findByText('Continuar sem conta'));
  const app = await findAppAfterDive();
  await ctx.learner.save({ declaredLevel: null, onboardedAt: new Date(0) });
  await ctx.cloud.auth.signUp(ana);
  await act(async () => void (await fireEvent.press(app)));
  expect(await screen.findByText('Entrar')).toBeOnTheScreen();
  expect(screen.queryByText('app')).toBeNull();
  expect(screen.queryByText('Continuar sem conta')).toBeNull();
});

it('app instalado sem o endereço do servidor avisa, em vez de abrir', async () => {
  await renderGate({ ...required(), cloud: null });
  expect(await screen.findByText(/gerada sem o endereço do servidor/)).toBeOnTheScreen();
});
