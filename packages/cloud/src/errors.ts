import { DomainError } from '@hitaru/core';

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos e tente de novo.',
  user_already_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  email_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  email_address_invalid: 'Confira o e-mail digitado.',
  weak_password: 'Escolha uma senha mais forte.',
  over_request_rate_limit: 'Muitas tentativas. Espere um pouco e tente de novo.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Espere um pouco e tente de novo.',
  signup_disabled: 'O cadastro está fechado no momento.',
};

interface CloudFailure {
  message: string;
  name?: string;
  code?: string;
  status?: number;
}

/** O supabase-js devolve falha de rede como erro comum, sem status HTTP. */
const isOffline = ({ name, status, message }: CloudFailure) =>
  name === 'AuthRetryableFetchError' || !status && /fetch|network/i.test(message);

export function toDomainError(error: CloudFailure): DomainError {
  if (isOffline(error)) {
    return new DomainError('offline', 'Sem conexão com o servidor. Seu progresso continua salvo neste aparelho.');
  }
  const message = error.code ? MESSAGES[error.code] : undefined;
  return new DomainError(error.code ?? 'cloud', message ?? 'O servidor não respondeu como esperado. Tente de novo.');
}
