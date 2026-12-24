import type { TestContext } from '@hitaru/core/testing';
import { act, waitFor } from '@testing-library/react-native';
import { DomainError, type UserId } from '@hitaru/core';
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

  it('recupera a senha por código e já entra', async () => {
    const ctx = newContext();
    await ctx.cloud.auth.signUp(ana);
    await ctx.cloud.auth.signOut();
    const { result, onSignedIn } = await renderForm(ctx);
    await act(async () => result.current.goTo('forgot'));
    await act(() => result.current.submit());
    expect(result.current).toMatchObject({ mode: 'reset', password: '' });
    await act(async () => {
      result.current.setCode('123456');
      result.current.setPassword('mergulho-novo');
    });
    await act(() => result.current.submit());
    expect(onSignedIn).toHaveBeenCalled();
    expect(await ctx.cloud.auth.current()).toMatchObject({ email: ana.email });
  });

  it('entra com o Google, perguntando antes de apagar os dados de outra conta', async () => {
    const ctx = newContext();
    ctx.cloud.server.socialEmail = 'ana@gmail.com';
    await ctx.syncStore.link('outra' as UserId, 'aparelho');
    const { result, onSignedIn } = await renderForm(ctx);
    expect(result.current.providers).toEqual(['google', 'apple']);
    await act(async () => void (await result.current.enterWith('google')));
    expect(result.current).toMatchObject({ conflict: true, error: null });
    await act(async () => result.current.cancelReplace());
    expect(result.current.conflict).toBe(false);
    expect(onSignedIn).not.toHaveBeenCalled();
    await act(async () => void (await result.current.enterWith('google')));
    await act(async () => void (await result.current.replaceAndSubmit()));
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect(await ctx.cloud.auth.current()).toMatchObject({ email: 'ana@gmail.com' });
  });

  it('na web, termina o login de quem volta do serviço', async () => {
    const ctx = newContext();
    ctx.cloud.server.socialEmail = 'ana@gmail.com';
    ctx.cloud.social.resume = () => ctx.cloud.social.start('google');
    const { onSignedIn } = await renderForm(ctx);
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledTimes(1));
  });

  it('reenvia o link de confirmação logo depois do cadastro', async () => {
    const ctx = newContext();
    ctx.cloud.server.confirmEmail = true;
    const { result } = await renderForm(ctx);
    expect(result.current.canResend).toBe(false);
    await act(() => result.current.submit());
    expect(result.current).toMatchObject({ canResend: true, resent: false });
    await act(async () => void (await result.current.resend()));
    expect(result.current).toMatchObject({ confirming: true, resent: true, error: null });
    expect(ctx.cloud.server.resent).toEqual([ana.email]);
  });

  it('oferece outro link a quem tenta entrar sem ter confirmado', async () => {
    const ctx = newContext();
    ctx.cloud.auth.signIn = async () => {
      throw new DomainError('email_not_confirmed', 'Confirme seu e-mail.');
    };
    const { result } = await renderForm(ctx);
    await act(async () => result.current.goTo('signIn'));
    await act(() => result.current.submit());
    expect(result.current).toMatchObject({ canResend: true, confirming: false, error: 'Confirme seu e-mail.' });
    ctx.cloud.server.offline = true;
    await act(async () => void (await result.current.resend()));
    expect(result.current).toMatchObject({ resent: false, canResend: true, error: 'Sem conexão.' });
  });

  it('mostra o erro do servidor', async () => {
    const ctx = newContext();
    const { result } = await renderForm(ctx);
    await act(async () => result.current.goTo('signIn'));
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
