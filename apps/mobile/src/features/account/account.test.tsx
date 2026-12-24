import type { TestContext } from '@hitaru/core/testing';
import { act, waitFor } from '@testing-library/react-native';
import type { UserId } from '@hitaru/core';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { syncedAtText } from './syncedAtText';
import { useAccount } from './useAccount';
import { useAccountForm } from './useAccountForm';

const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };

async function renderForm(ctx: TestContext) {
  const onSignedIn = jest.fn();
  const { result } = await renderServiceHook(() => useAccountForm(onSignedIn), ctx);
  await waitFor(() => expect(result.current).not.toBeNull());
  await act(async () => {
    result.current.setEmail(ana.email);
    result.current.setPassword(ana.password);
  });
  return { result, onSignedIn };
}

describe('useAccountForm', () => {
  it('explica que falta confirmar o e-mail e passa para "entrar"', async () => {
    const ctx = newContext();
    ctx.cloud.server.confirmEmail = true;
    const { result, onSignedIn } = await renderForm(ctx);
    await act(() => result.current.submit());
    expect(result.current).toMatchObject({ confirming: true, mode: 'signIn', error: null });
    expect(onSignedIn).not.toHaveBeenCalled();
    await act(() => result.current.submit());
    expect(onSignedIn).toHaveBeenCalled();
  });

  it('pergunta antes de apagar os dados de outra conta', async () => {
    const ctx = newContext();
    await ctx.syncStore.link('outra' as UserId, 'aparelho');
    const { result, onSignedIn } = await renderForm(ctx);
    await act(() => result.current.submit());
    expect(result.current).toMatchObject({ conflict: true, error: null });
    expect((await ctx.syncStore.state()).accountId).toBe('outra');
    await act(() => result.current.replaceAndSubmit());
    expect(onSignedIn).toHaveBeenCalled();
    expect((await ctx.syncStore.state()).accountId).not.toBe('outra');
  });

  it('mostra o erro do servidor', async () => {
    const ctx = newContext();
    const { result } = await renderForm(ctx);
    await act(async () => result.current.switchMode());
    await act(() => result.current.submit());
    expect(result.current.error).toBe('E-mail ou senha incorretos.');
  });
});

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
