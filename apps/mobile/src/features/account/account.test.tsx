import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { syncedAtText } from './syncedAtText';
import { useAccount } from './useAccount';

const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };

it('useAccount sincroniza, mostra a falha e sai mantendo os dados', async () => {
  const ctx = newContext();
  await ctx.cloud.auth.signUp(ana);
  const { result } = await renderServiceHook(() => useAccount(), ctx);
  await waitFor(() => expect(result.current?.status?.account?.email).toBe(ana.email));

  await act(() => result.current.syncNow());
  expect(result.current.status?.lastSyncedAt).toEqual(ctx.clock.now());

  ctx.cloud.server.offline = true;
  await act(() => result.current.syncNow());
  expect(result.current.error).toBe('Sem conexão.');

  await act(() => result.current.leave());
  expect(result.current.status?.account).toBeNull();
  expect((await ctx.syncStore.state()).accountId).not.toBeNull();
});

it('syncedAtText', () => {
  const now = new Date(2026, 11, 20, 10, 0);
  expect(syncedAtText(null, now)).toBe('Ainda não sincronizado');
  expect(syncedAtText(new Date(2026, 11, 20, 9, 59, 30), now)).toBe('Sincronizado agora há pouco');
  expect(syncedAtText(new Date(2026, 11, 20, 8, 0), now)).toBe('Sincronizado há 2 h');
});

it('useAccount apaga a conta só com a senha certa', async () => {
  const ctx = newContext();
  await ctx.cloud.auth.signUp(ana);
  const { result } = await renderServiceHook(() => useAccount(), ctx);
  await waitFor(() => expect(result.current?.status?.account).toBeTruthy());
  await act(() => result.current.remove('errada'));
  expect(result.current).toMatchObject({ error: 'E-mail ou senha incorretos.', status: { account: { email: ana.email } } });
  await act(() => result.current.remove(ana.password));
  expect(result.current).toMatchObject({ error: null, status: { account: null } });
});
