import { DomainError } from '@hitaru/core';

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos e tente de novo.',
  user_already_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  email_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  email_address_invalid: 'Confira o e-mail digitado.',
  otp_expired: 'Código errado ou vencido. Confira ou peça outro.',
  weak_password: 'Escolha uma senha mais forte.',
  over_request_rate_limit: 'Muitas tentativas. Espere um pouco e tente de novo.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Espere um pouco e tente de novo.',
  // Códigos do banco: o primeiro é do Postgres, os HT são de `supabase/migrations`.
  42501: 'Entre na sua conta para continuar.',
  HT001: 'Este deck foi removido pela moderação e não pode voltar ao catálogo.',
  HT002: 'Este nome de autor não está disponível. Escolha outro.',
  HT003: 'O deck tem conteúdo que o catálogo não aceita: textos longos ou itens demais.',
  HT004: 'Você chegou ao limite de decks publicados.',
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
