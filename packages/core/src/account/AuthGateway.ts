import type { UserId } from '../shared/ids';

export interface Account {
  id: UserId;
  email: string;
}

export interface Credentials {
  email: string;
  password: string;
}

/** Porta do serviço de contas. As falhas chegam como DomainError, com texto para o usuário. */
export interface AuthGateway {
  /** null = ninguém entrou neste aparelho. */
  current(): Promise<Account | null>;
  /** null = conta criada, mas falta confirmar o e-mail antes de entrar. */
  signUp(credentials: Credentials): Promise<Account | null>;
  signIn(credentials: Credentials): Promise<Account>;
  signOut(): Promise<void>;
}
