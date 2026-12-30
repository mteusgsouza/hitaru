import { DomainError } from '../shared/errors';
import { halfWidth } from '../shared/typed';
import type { Credentials } from './AuthGateway';

export const MIN_PASSWORD_LENGTH = 8;

/** Só pega engano de digitação: quem valida o endereço é o e-mail de confirmação. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  const trimmed = email.trim().toLowerCase();
  if (!EMAIL.test(trimmed)) throw new DomainError('invalid_email', 'Confira o e-mail digitado.');
  return trimmed;
}

export function normalizeCredentials({ email, password }: Credentials): Credentials {
  const trimmed = normalizeEmail(email);
  if (!password) throw new DomainError('missing_password', 'Digite a senha.');
  return { email: trimmed, password };
}

/** O código do e-mail, com ou sem espaços. */
export function normalizeCode(code: string): string {
  const digits = halfWidth(code).replace(/\s/g, '');
  if (!digits) throw new DomainError('missing_code', 'Digite o código que enviamos.');
  return digits;
}

/** Só ao criar a conta: quem já tem senha entra com a que tiver. */
export function assertStrongPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new DomainError('weak_password', `A senha precisa de pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
  }
}
