import { describe, expect, it, vi } from 'vitest';
import { toDomainError } from './errors';
import { SupabaseAuth } from './SupabaseAuth';

const user = { id: 'u1', email: 'ana@exemplo.com' };
type Auth = ConstructorParameters<typeof SupabaseAuth>[0];
const calls: string[] = [];
const authWith = (methods: Record<string, unknown>, hasSession = false) => new SupabaseAuth(methods as unknown as Auth, { rpc: async (name) => (calls.push(name), { data: null, error: null }) }, async () => hasSession);

it('traduz as falhas do servidor e reconhece a falta de conexão', () => {
  expect(toDomainError({ message: 'x', code: 'invalid_credentials', status: 400 }).message).toBe('E-mail ou senha incorretos.');
  expect(toDomainError({ message: 'TypeError: Failed to fetch', status: 0 }).code).toBe('offline');
  expect(toDomainError({ message: 'x', name: 'AuthRetryableFetchError', status: 503 }).code).toBe('offline');
  expect(toDomainError({ message: 'boom', status: 500 }).code).toBe('cloud');
});

it('sem rede para renovar a sessão, avisa em vez de dizer que a pessoa saiu', async () => {
  const failure = { message: 'fetch failed', name: 'AuthRetryableFetchError' };
  const offline = authWith({ getSession: async () => ({ data: { session: null }, error: failure }) });
  await expect(offline.current()).rejects.toMatchObject({ code: 'offline' });
  const expired = authWith({ getSession: async () => ({ data: { session: null }, error: { message: 'x', status: 400 } }) });
  expect(await expired.current()).toBeNull();
});

it('criar conta devolve null enquanto o e-mail não é confirmado', async () => {
  const pending = authWith({ signUp: async () => ({ data: { user, session: null }, error: null }) });
  expect(await pending.signUp({ email: user.email, password: 'x' })).toBeNull();
  const ready = authWith({ signUp: async () => ({ data: { user, session: { user } }, error: null }) });
  expect(await ready.signUp({ email: user.email, password: 'x' })).toEqual(user);
});

it('avisa que o e-mail já tem conta, em vez de esperar um código que não chega', async () => {
  const known = authWith({ signUp: async () => ({ data: { user: { ...user, identities: [] }, session: null }, error: null }) });
  await expect(known.signUp({ email: user.email, password: 'x' })).rejects.toMatchObject({ code: 'email_exists' });
});

describe('terminar o cadastro com o código', () => {
  const credentials = { email: user.email, password: 'mergulho-1' };
  const confirm = (updateError: object | null, otpError: object | null = null) => {
    const updateUser = vi.fn(async () => ({ error: updateError }));
    const signOut = vi.fn(async () => ({ error: null }));
    const verifyOtp = vi.fn(async () => ({ data: { user: otpError ? null : user }, error: otpError }));
    return { updateUser, signOut, verifyOtp, run: () => authWith({ updateUser, signOut, verifyOtp }).confirmSignUp(credentials, '123456') };
  };

  it('entra e grava a senha digitada', async () => {
    const { run, verifyOtp, updateUser, signOut } = confirm(null);
    expect(await run()).toEqual(user);
    expect(verifyOtp).toHaveBeenCalledWith({ email: user.email, token: '123456', type: 'email' });
    expect(updateUser).toHaveBeenCalledWith({ password: credentials.password });
    expect(signOut).not.toHaveBeenCalled();
    expect(await confirm({ message: 'x', code: 'same_password', status: 422 }).run()).toEqual(user);
  });

  it('código errado não mexe na senha; sem gravar a senha, manda entrar de novo', async () => {
    const wrong = confirm(null, { message: 'x', code: 'otp_expired', status: 403 });
    await expect(wrong.run()).rejects.toMatchObject({ code: 'otp_expired' });
    expect(wrong.updateUser).not.toHaveBeenCalled();
    const dropped = confirm({ message: 'fetch failed', name: 'AuthRetryableFetchError' });
    await expect(dropped.run()).rejects.toMatchObject({ code: 'sign_in_again' });
    expect(dropped.signOut).toHaveBeenCalled();
  });
});

it('reenvia o código do cadastro e explica o limite de envios', async () => {
  const resend = vi.fn(async () => ({ error: null }));
  await authWith({ resend }).resendConfirmation(user.email);
  expect(resend).toHaveBeenCalledWith({ type: 'signup', email: user.email });
  const limited = authWith({ resend: async () => ({ error: { message: 'x', code: 'over_email_send_rate_limit', status: 429 } }) });
  await expect(limited.resendConfirmation(user.email)).rejects.toThrow('Muitos e-mails enviados');
});

it('sair vale só para este aparelho', async () => {
  const signOut = vi.fn(async () => ({ error: null }));
  await authWith({ signOut }).signOut();
  expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
});

it('sair sem internet vale, desde que a sessão tenha saído do aparelho', async () => {
  const signOut = async () => ({ error: { message: 'fetch failed', name: 'AuthRetryableFetchError' } });
  await expect(authWith({ signOut }).signOut()).resolves.toBeUndefined();
  await expect(authWith({ signOut }, true).signOut()).rejects.toMatchObject({ code: 'offline' });
});

describe('trocar a senha com o código', () => {
  const credentials = { email: user.email, password: 'mergulho-novo' };
  const reset = (updateError: object | null, otpError: object | null = null) => {
    const updateUser = vi.fn(async () => ({ error: updateError }));
    const signOut = vi.fn(async () => ({ error: null }));
    const verifyOtp = vi.fn(async () => ({ error: otpError }));
    return { updateUser, signOut, verifyOtp, run: () => authWith({ updateUser, signOut, verifyOtp }).resetPassword(credentials, '123456') };
  };

  it('usa o código, troca e encerra a sessão temporária', async () => {
    const { run, verifyOtp, signOut } = reset(null);
    await run();
    expect(verifyOtp).toHaveBeenCalledWith({ email: user.email, token: '123456', type: 'recovery' });
    expect(signOut).toHaveBeenCalledWith({ scope: 'global' });
    await expect(reset({ message: 'x', code: 'same_password', status: 422 }).run()).resolves.toBeUndefined();
  });

  it('com código vencido não mexe na senha; senha recusada também encerra a sessão', async () => {
    const expired = reset(null, { message: 'x', code: 'otp_expired', status: 403 });
    await expect(expired.run()).rejects.toMatchObject({ code: 'otp_expired' });
    expect(expired.updateUser).not.toHaveBeenCalled();
    const weak = reset({ message: 'x', code: 'weak_password', status: 422 });
    await expect(weak.run()).rejects.toMatchObject({ code: 'weak_password' });
    expect(weak.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
});

it('apagar a conta confere a senha antes', async () => {
  const session = { getSession: async () => ({ data: { session: { user } }, error: null }), signOut: async () => ({ error: null }) };
  const wrong = authWith({ ...session, signInWithPassword: async () => ({ data: {}, error: { message: 'x', code: 'invalid_credentials', status: 400 } }) });
  await expect(wrong.deleteAccount('errada')).rejects.toMatchObject({ code: 'invalid_credentials' });
  expect(calls).toEqual([]);
  await authWith({ ...session, signInWithPassword: async () => ({ data: { user }, error: null }) }).deleteAccount('certa');
  expect(calls).toEqual(['delete_my_account']);
});
