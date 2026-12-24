import type { UserId } from '../shared/ids';

export interface Account {
  id: UserId;
  email: string;
  /** Só entra por Google ou Apple: não há senha para pedir. */
  passwordless?: boolean;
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
  /** Envia de novo o link do cadastro. Não revela se o endereço tem conta. */
  resendConfirmation(email: string): Promise<void>;
  signIn(credentials: Credentials): Promise<Account>;
  signOut(): Promise<void>;
  /** Envia um código por e-mail. Não revela se o endereço tem conta. */
  requestPasswordReset(email: string): Promise<void>;
  /** Troca a senha com o código recebido. Não deixa ninguém dentro da conta. */
  resetPassword(credentials: Credentials, code: string): Promise<void>;
  /** Apaga para sempre a conta que entrou e tudo que é dela no servidor. `null` só vale para conta sem senha. */
  deleteAccount(password: string | null): Promise<void>;
}
