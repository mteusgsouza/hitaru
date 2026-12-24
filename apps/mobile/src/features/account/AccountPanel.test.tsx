import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { newContext } from '@/testing/renderServiceHook';
import { renderWithServices } from '@/testing/renderWithServices';
import { AccountPanel } from './AccountPanel';
import { useAccount } from './useAccount';

const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };

function Panel() {
  const { status, ...actions } = useAccount();
  return status?.account ? <AccountPanel account={status.account} status={status} now={new Date()} actions={actions} /> : null;
}

async function open() {
  const ctx = newContext();
  await ctx.cloud.auth.signUp(ana);
  await renderWithServices(<Panel />, ctx);
  await screen.findByText(ana.email);
  return ctx;
}

it('mostra o motivo quando a sincronização falha', async () => {
  const ctx = await open();
  ctx.cloud.server.offline = true;
  await fireEvent.press(screen.getByLabelText('Sincronizar agora'));
  expect(await screen.findByText('Sem conexão.')).toBeOnTheScreen();
  // O erro da sincronização não aparece na confirmação de apagar.
  await fireEvent.press(screen.getByText('Apagar conta'));
  expect(screen.queryByText('Sem conexão.')).toBeNull();
});

it('apagar pede a senha, avisa se estiver errada e dá para cancelar', async () => {
  const ctx = await open();
  await fireEvent.press(screen.getByText('Apagar conta'));
  expect(screen.queryByText('Sair da conta')).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('Sua senha'), 'errada');
  await fireEvent.press(screen.getByRole('button', { name: 'Apagar conta' }));
  expect(await screen.findByText('E-mail ou senha incorretos.')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Cancelar'));
  expect(screen.getByText('Sair da conta')).toBeOnTheScreen();
  expect(screen.queryByText('E-mail ou senha incorretos.')).toBeNull();
  expect(await ctx.cloud.auth.current()).not.toBeNull();
});

it('sair fecha a conta', async () => {
  const ctx = await open();
  await act(async () => void (await fireEvent.press(screen.getByText('Sair da conta'))));
  await waitFor(() => expect(screen.queryByText(ana.email)).toBeNull());
  expect(await ctx.cloud.auth.current()).toBeNull();
});

it('não sai enquanto o progresso não foi salvo na conta', async () => {
  const ctx = await open();
  ctx.syncStore.edit({ table: 'decks', id: 'kana', changedAt: 1, data: {} });
  ctx.cloud.server.offline = true;
  await fireEvent.press(screen.getByText('Sair da conta'));
  expect(await screen.findByText(/ainda não foi salvo na conta/)).toBeOnTheScreen();
  expect(await ctx.cloud.auth.current()).not.toBeNull();
});
