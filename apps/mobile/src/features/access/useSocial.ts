import type { SocialProvider } from '@hitaru/core';
import { useEffect, useRef } from 'react';
import { useServices } from '@/di/ServicesProvider';
import type { AccessTools } from './useAccess';

/** Entrar com Google ou Apple. Também termina, ao abrir a tela, o login de quem está voltando do serviço. */
export function useSocial({ enter }: Pick<AccessTools, 'enter'>) {
  const { socialSignIn } = useServices();
  const { providers } = socialSignIn;

  const resume = useRef(() => enter(() => socialSignIn.resume()));
  useEffect(() => {
    if (providers.length > 0) void resume.current();
    // Só ao abrir a tela.
  }, [providers.length]);

  return {
    providers,
    enterWith: (provider: SocialProvider) => enter(() => socialSignIn.start(provider)),
  };
}
