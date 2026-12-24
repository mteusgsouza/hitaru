import { expect, it, vi } from 'vitest';
import { toDomainError } from './errors';
import { SupabaseAuth } from './SupabaseAuth';

const user = { id: 'u1', email: 'ana@exemplo.com' };
type Auth = ConstructorParameters<typeof SupabaseAuth>[0];
const authWith = (methods: Record<string, unknown>) => new SupabaseAuth(methods as unknown as Auth);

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

it('sair vale só para este aparelho', async () => {
  const signOut = vi.fn(async () => ({ error: null }));
  await authWith({ signOut }).signOut();
  expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
});
