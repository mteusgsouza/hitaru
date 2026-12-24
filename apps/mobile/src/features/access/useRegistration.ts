import { DomainError } from '@hitaru/core';
import { useRef } from 'react';
import { useServices } from '@/di/ServicesProvider';
import type { AccessTools } from './useAccess';

const hasCode = (e: unknown, code: string) => e instanceof DomainError && e.code === code;

/** Criar conta, terminar com o código do e-mail e entrar. */
export function useRegistration({ credentials, code, enter, run, steps, codeSent }: AccessTools) {
  const services = useServices();
  /** O cadastro que já recebeu um código: voltar e continuar não pede outro. */
  const awaiting = useRef('');
  const draft = JSON.stringify(credentials);

  const signUp = () =>
    enter(async () => {
      if (awaiting.current === draft) {
        steps.push('confirm');
        return null;
      }
      const result = await services.signUp.execute(credentials);
      if (!result) {
        awaiting.current = draft;
        codeSent('confirm');
      }
      return result;
    });

  const confirm = () =>
    enter(() =>
      services.confirmSignUp.execute(credentials, code).catch((e: unknown) => {
        if (hasCode(e, 'sign_in_again')) steps.swap('signIn');
        throw e;
      }),
    );

  const signIn = () =>
    enter(() =>
      services.signIn.execute(credentials).catch(async (e: unknown) => {
        if (!hasCode(e, 'email_not_confirmed')) throw e;
        // Fechou o app antes do código. Se o envio falhar, dá para pedir outro na própria tela.
        await services.resendConfirmation.execute(credentials.email).catch(() => undefined);
        codeSent('confirm');
        return null;
      }),
    );

  const resendConfirmation = () =>
    run(async () => {
      await services.resendConfirmation.execute(credentials.email);
      codeSent('confirm');
    });

  return { signUp, confirm, signIn, resendConfirmation };
}
