import { useRef } from 'react';
import { useServices } from '@/di/ServicesProvider';
import type { AccessTools } from './useAccess';

/** Trocar a senha com o código do e-mail e já entrar com ela. */
export function useRecovery({ credentials, code, enter, run, codeSent }: AccessTools) {
  const { requestPasswordReset, resetPassword, signIn } = useServices();
  /** A senha já foi trocada com o código, que só vale uma vez: falta só entrar. */
  const changed = useRef(false);

  const requestReset = () =>
    run(async () => {
      await requestPasswordReset.execute(credentials.email);
      changed.current = false;
      codeSent('reset');
    });

  const reset = () =>
    enter(async () => {
      if (!changed.current) await resetPassword.execute(credentials, code);
      changed.current = true;
      return signIn.execute(credentials);
    });

  return { requestReset, reset };
}
