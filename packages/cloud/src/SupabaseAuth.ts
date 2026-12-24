import { DomainError, type Account, type AuthGateway, type Credentials, type UserId } from '@hitaru/core';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { toDomainError } from './errors';

const accountOf = (user: User): Account => ({ id: user.id as UserId, email: user.email ?? '' });

export class SupabaseAuth implements AuthGateway {
  constructor(private readonly auth: Pick<SupabaseClient['auth'], 'getSession' | 'signUp' | 'signInWithPassword' | 'signOut'>) {}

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
}
