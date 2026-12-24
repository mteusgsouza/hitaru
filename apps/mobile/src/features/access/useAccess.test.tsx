import type { TestContext } from '@hitaru/core/testing';
import type { UserId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useAccess } from './useAccess';
import type { AccessStep } from './useSteps';

const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };
const CODE = '123456';

async function open(ctx: TestContext, initial: AccessStep = 'signUp') {
  const onSignedIn = jest.fn();
  const { result } = await renderServiceHook(() => useAccess(onSignedIn, initial), ctx);
  await waitFor(() => expect(result.current).not.toBeNull());
  const type = (over: Partial<typeof ana> & { code?: string }) =>
    act(async () => {
      if (over.email !== undefined) result.current.setEmail(over.email);
      if (over.password !== undefined) result.current.setPassword(over.password);
      if (over.code !== undefined) result.current.setCode(over.code);
    });
  /** Toca num botão e espera o resultado. */
  const press = (action: (access: typeof result.current) => unknown) => act(async () => void (await action(result.current)));
  await type(ana);
  return { result, onSignedIn, type, press };
}

function withCode() {
  const ctx = newContext();
  ctx.cloud.server.confirmEmail = true;
  return ctx;
}

describe('criar conta', () => {
  it('pede o código e já entra, sem digitar a senha de novo', async () => {
    const { result, onSignedIn, type, press } = await open(withCode());
    await press((a) => a.signUp());
    expect(result.current).toMatchObject({ step: 'confirm', errors: {}, resendIn: 60 });
    await press((a) => a.confirm());
    expect(result.current.errors.code).toBe('Digite o código que enviamos.');
    await type({ code: '000000' });
    await press((a) => a.confirm());
    expect(result.current.errors.code).toContain('Código errado');
    expect(onSignedIn).not.toHaveBeenCalled();
    await type({ code: CODE });
    await press((a) => a.confirm());
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });

  it('voltar e continuar com os mesmos dados não pede outro código; reenviar, sim', async () => {
    const ctx = withCode();
    const { result, press } = await open(ctx);
    const signUp = jest.spyOn(ctx.cloud.auth, 'signUp');
    await press((a) => a.signUp());
    await press((a) => a.back());
    expect(result.current.step).toBe('signUp');
    await press((a) => a.signUp());
    expect(result.current.step).toBe('confirm');
    expect(signUp).toHaveBeenCalledTimes(1);
    await press((a) => a.resend());
    expect(ctx.cloud.server.resent).toEqual([ana.email]);
    await press((a) => a.back());
    expect(result.current.step).toBe('signUp');
  });

  it('e-mail que já tem conta leva para entrar com ele preenchido', async () => {
    const ctx = newContext();
    await ctx.cloud.auth.signUp(ana);
    await ctx.cloud.auth.signOut();
    const { result, onSignedIn, press } = await open(ctx);
    await press((a) => a.signUp());
    expect(result.current).toMatchObject({ errorCode: 'email_exists', errors: { email: expect.any(String) as string } });
    await press((a) => a.swap('signIn'));
    expect(result.current).toMatchObject({ step: 'signIn', email: ana.email, errors: {}, canGoBack: false });
    await press((a) => a.signIn());
    expect(onSignedIn).toHaveBeenCalled();
  });
});

describe('entrar', () => {
  it('quem fechou o app antes do código recebe outro e termina o cadastro', async () => {
    const ctx = withCode();
    await ctx.cloud.auth.signUp(ana);
    const { result, onSignedIn, type, press } = await open(ctx, 'signIn');
    await press((a) => a.signIn());
    expect(result.current).toMatchObject({ step: 'confirm', errors: {} });
    expect(ctx.cloud.server.resent).toEqual([ana.email]);
    await type({ code: CODE });
    await press((a) => a.confirm());
    expect(onSignedIn).toHaveBeenCalled();
  });

  it('num aparelho que era de outra conta, entra direto, sem perguntar nada', async () => {
    const ctx = newContext();
    await ctx.cloud.auth.signUp(ana);
    await ctx.cloud.auth.signOut();
    await ctx.syncStore.link('outra' as UserId, 'aparelho');
    const { result, onSignedIn, press } = await open(ctx, 'signIn');
    await press((a) => a.signIn());
    expect(result.current).toMatchObject({ step: 'signIn', errors: {} });
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect((await ctx.syncStore.state()).accountId).toBe(`user:${ana.email}`);
  });

  it('falha que não é de um campo vale para a tela toda', async () => {
    const ctx = newContext();
    const { result, press } = await open(ctx, 'signIn');
    ctx.cloud.server.offline = true;
    await press((a) => a.signIn());
    expect(result.current.errors).toEqual({ form: 'Sem conexão.' });
  });
});

describe('recuperar a senha', () => {
  it('troca com o código e já entra', async () => {
    const ctx = newContext();
    await ctx.cloud.auth.signUp(ana);
    await ctx.cloud.auth.signOut();
    const { result, onSignedIn, type, press } = await open(ctx, 'signIn');
    await press((a) => a.push('forgot'));
    await press((a) => a.requestReset());
    expect(result.current).toMatchObject({ step: 'reset', password: '' });
    await type({ code: CODE, password: 'mergulho-novo' });
    await press((a) => a.reset());
    expect(onSignedIn).toHaveBeenCalled();
  });

  it('se a internet cair depois da troca, tentar de novo não gasta outro código', async () => {
    const ctx = newContext();
    await ctx.cloud.auth.signUp(ana);
    await ctx.cloud.auth.signOut();
    const { result, onSignedIn, type, press } = await open(ctx, 'forgot');
    await press((a) => a.requestReset());
    await type({ code: CODE, password: 'mergulho-novo' });
    const signIn = ctx.cloud.auth.signIn;
    ctx.cloud.auth.signIn = () => Promise.reject(new Error('caiu'));
    await press((a) => a.reset());
    expect(result.current.errors.form).toBe('caiu');
    ctx.cloud.auth.signIn = signIn;
    await press((a) => a.reset());
    expect(onSignedIn).toHaveBeenCalled();
  });
});

describe('Google e Apple', () => {
  it('entra com um toque', async () => {
    const ctx = newContext();
    ctx.cloud.server.socialEmail = 'ana@gmail.com';
    const { result, onSignedIn, press } = await open(ctx);
    expect(result.current.providers).toEqual(['google', 'apple']);
    await press((a) => a.enterWith('google'));
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect(await ctx.cloud.auth.current()).toMatchObject({ email: 'ana@gmail.com' });
  });

  it('na web, termina o login de quem volta do serviço', async () => {
    const ctx = newContext();
    ctx.cloud.server.socialEmail = 'ana@gmail.com';
    ctx.cloud.social.resume = () => ctx.cloud.social.start('google');
    const { onSignedIn } = await open(ctx);
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledTimes(1));
  });
});
