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
    /** Há uma sessão guardada no aparelho? */
    readonly hasSession: () => Promise<boolean>,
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
    // Para quem já tem conta o servidor não falha nem envia código: devolve um usuário sem identidades.
    if (data.user?.identities?.length === 0) throw toDomainError({ message: 'email exists', code: 'email_exists' });
    return data.session && accountOf(data.session.user);
  }

  async confirmSignUp({ email, password }: Credentials, code: string): Promise<Account> {
    const { data, error } = await this.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error) throw toDomainError(error);
    // O servidor guarda a senha de quem começou o cadastro, que pode não ser a dona do e-mail.
    const { error: refused } = await this.auth.updateUser({ password });
    if (data.user && (!refused || refused.code === 'same_password')) return accountOf(data.user);
    await this.auth.signOut({ scope: 'local' });
    throw new DomainError('sign_in_again', 'Seu e-mail foi confirmado. Agora entre com sua senha.');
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
    // Sem internet o servidor não fica sabendo, mas a sessão já saiu do aparelho.
    if (error && (await this.hasSession())) throw toDomainError(error);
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
    // Escolher de novo a senha que já valia dá no mesmo.
    const changed = !refused || refused.code === 'same_password';
    // Senha nova: quem estava dentro da conta em outro aparelho precisa entrar de novo.
    await this.auth.signOut({ scope: changed ? 'global' : 'local' });
    if (!changed) throw toDomainError(refused);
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
