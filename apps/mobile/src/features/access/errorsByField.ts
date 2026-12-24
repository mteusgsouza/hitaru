type Field = 'email' | 'password' | 'code' | 'form';

const FIELDS: Record<string, Field> = {
  invalid_email: 'email',
  email_address_invalid: 'email',
  email_exists: 'email',
  user_already_exists: 'email',
  missing_password: 'password',
  weak_password: 'password',
  invalid_credentials: 'password',
  missing_code: 'code',
  otp_expired: 'code',
};

/** Põe a mensagem embaixo do campo a que ela se refere; o resto vale para a tela toda (`form`). */
export function errorsByField(error: string | null, code: string | null): Partial<Record<Field, string>> {
  return error ? { [FIELDS[code ?? ''] ?? 'form']: error } : {};
}
