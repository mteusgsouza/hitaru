import { DomainError, type Account, type AuthGateway, type Credentials, type UserId } from '@hitaru/core';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { toDomainError } from './errors';
import { callRpc, type RpcClient } from './rpc';

type AuthClient = Pick<
  SupabaseClient['auth'],
  'getSession' | 'signUp' | 'resend' | 'signInWithPassword' | 'signOut' | 'resetPasswordForEmail' | 'verifyOtp' | 'updateUser'
>;

export function accountOf(user: User): Account {
  const account = { id: user.id as UserId, email: user.email ?? '' };
  const providers: unknown = user.app_metadata?.providers;
  return Array.isArray(providers) && !providers.includes('email') ? { ...account, passwordless: true } : account;
}

export class SupabaseAuth implements AuthGateway {
  constructor(
    private readonly auth: AuthClient,
    private readonly client: RpcClient,
  ) {}

  async current(): Promise<Account | null> {
    const { data, error } = await this.auth.getSession();
    if (data.session) return accountOf(data.session.user);
    // Sem rede para renovar a sessão não é o mesmo que ter saído da conta.
    if (error && toDomainError(error).code === 'offline') throw toDomainError(error);
    return null;
  }

  async signUp(credentials: Credentials): Promise<Account | null> {
    const { data, error } = await this.auth.signUp(credentials);
    if (error) throw toDomainError(error);
    return data.session && accountOf(data.session.user);
  }

  async resendConfirmation(email: string): Promise<void> {
    const { error } = await this.auth.resend({ type: 'signup', email });
    if (error) throw toDomainError(error);
  }

  async signIn(credentials: Credentials): Promise<Account> {
    const { data, error } = await this.auth.signInWithPassword(credentials);
    if (error) throw toDomainError(error);
    if (!data.user) throw new DomainError('cloud', 'Não foi possível entrar. Tente de novo.');
    return accountOf(data.user);
  }

  /** Só deste aparelho: os outros continuam na conta. */
  async signOut(): Promise<void> {
    const { error } = await this.auth.signOut({ scope: 'local' });
    if (error) throw toDomainError(error);
  }

  /** O modelo de e-mail do projeto precisa mostrar o código (`{{ .Token }}`). */
  async requestPasswordReset(email: string): Promise<void> {
    const { error } = await this.auth.resetPasswordForEmail(email);
    if (error) throw toDomainError(error);
  }

  async resetPassword({ email, password }: Credentials, code: string): Promise<void> {
    const { error } = await this.auth.verifyOtp({ email, token: code, type: 'recovery' });
    if (error) throw toDomainError(error);
    // O código abre uma sessão só para trocar a senha.
    const { error: refused } = await this.auth.updateUser({ password });
    await this.auth.signOut({ scope: 'local' });
    // Escolher de novo a senha que já valia dá no mesmo.
    if (refused && refused.code !== 'same_password') throw toDomainError(refused);
  }

  async deleteAccount(password: string | null): Promise<void> {
    const account = await this.current();
    if (!account) throw new DomainError('signed_out', 'Entre na sua conta para continuar.');
    if (password !== null) await this.signIn({ email: account.email, password });
    else if (!account.passwordless) throw new DomainError('missing_password', 'Digite a senha.');
    await callRpc(this.client, 'delete_my_account', {});
    // A conta já não existe: falhar ao encerrar a sessão não muda nada.
    await this.auth.signOut({ scope: 'local' });
  }
}
