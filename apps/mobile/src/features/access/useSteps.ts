import { useCallback, useState } from 'react';

/** Uma tela para cada tarefa do acesso. */
export type AccessStep = 'welcome' | 'signUp' | 'confirm' | 'signIn' | 'forgot' | 'reset';

/** Por onde a pessoa passou, para "Voltar" desfazer um passo de cada vez. */
export function useSteps(initial: AccessStep) {
  const [stack, setStack] = useState<AccessStep[]>([initial]);
  return {
    step: stack.at(-1) ?? initial,
    /** Quantos passos há atrás deste; zero = não há para onde voltar. */
    position: stack.length - 1,
    push: useCallback((next: AccessStep) => setStack((all) => [...all, next]), []),
    /** Troca a tela atual, sem acrescentar um passo ao "Voltar". */
    swap: useCallback((next: AccessStep) => setStack((all) => [...all.slice(0, -1), next]), []),
    pop: useCallback(() => setStack((all) => (all.length > 1 ? all.slice(0, -1) : all)), []),
  };
}

export type Steps = ReturnType<typeof useSteps>;
