import { DomainError, type SignInResult, type SocialProvider } from '@hitaru/core';
import { useEffect, useRef, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import type { useAction } from '@/shared/useAction';

export const isOtherAccount = (e: unknown) => e instanceof DomainError && e.code === 'other_account';

/** Entrar com Google ou Apple. Também termina, ao abrir a tela, o login de quem está voltando do serviço. */
export function useSocialLogin(run: ReturnType<typeof useAction>['run'], onSignedIn: () => void | Promise<void>) {
  const { socialSignIn } = useServices();
  /** O aparelho tem dados de outra conta: só continua se a pessoa aceitar apagá-los. */
  const [conflict, setConflict] = useState(false);

  const finish = (login: () => Promise<SignInResult | null>) =>
    run(async () => {
      try {
        const result = await login();
        setConflict(false);
        if (result) await onSignedIn();
      } catch (e) {
        if (!isOtherAccount(e)) throw e;
        setConflict(true);
      }
    });

  const resume = useRef(() => finish(() => socialSignIn.resume()));
  useEffect(() => {
    if (socialSignIn.providers.length > 0) void resume.current();
  }, [socialSignIn]);

  return {
    providers: socialSignIn.providers,
    conflict,
    start: (provider: SocialProvider) => finish(() => socialSignIn.start(provider)),
    replace: () => finish(() => socialSignIn.replaceData()),
    cancel: () => setConflict(false),
  };
}
