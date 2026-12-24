import type { Credentials, SignInResult } from '@hitaru/core';
import { useState } from 'react';
import { useAction } from '@/shared/useAction';
import { errorsByField } from './errorsByField';
import { useCooldown } from './useCooldown';
import { useRecovery } from './useRecovery';
import { useRegistration } from './useRegistration';
import { useSocial } from './useSocial';
import { useSteps, type AccessStep, type Steps } from './useSteps';

/** O que cada tarefa do acesso recebe para trabalhar. */
export interface AccessTools {
  credentials: Credentials;
  code: string;
  run: ReturnType<typeof useAction>['run'];
  /** Tenta entrar por algum caminho e, se conseguir, sai das telas de acesso. null = ainda falta outro passo. */
  enter: (attempt: () => Promise<SignInResult | null>) => Promise<unknown>;
  steps: Steps;
  /** Um código acabou de ser enviado: mostra a tela em que ele é digitado. */
  codeSent: (step: 'confirm' | 'reset') => void;
}

/** Criar conta, confirmar o e-mail, entrar e recuperar a senha. `onSignedIn` só é chamado com a pessoa já dentro. */
export function useAccess(onSignedIn: () => void | Promise<void>, initial: AccessStep = 'welcome') {
  const { run, error, errorCode, busy, clearError } = useAction();
  const steps = useSteps(initial);
  const cooldown = useCooldown();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');

  const enter: AccessTools['enter'] = (attempt) =>
    run(async () => {
      if (await attempt()) await onSignedIn();
    });
  const codeSent: AccessTools['codeSent'] = (next) => {
    setCode('');
    cooldown.start();
    // Quem chega da tela do e-mail ainda vai escolher a senha nova.
    if (steps.step === 'forgot') setPassword('');
    if (steps.step !== next) steps.push(next);
  };
  const tools: AccessTools = { credentials: { email, password }, code, run, enter, steps, codeSent };
  const { resendConfirmation, ...registration } = useRegistration(tools);
  const recovery = useRecovery(tools);

  const move = (go: () => void) => {
    go();
    clearError();
  };
  return {
    step: steps.step, email, password, code, busy, errorCode,
    errors: errorsByField(error, errorCode),
    setEmail, setPassword, setCode,
    ...registration, ...recovery, ...useSocial({ enter }),
    resend: steps.step === 'reset' ? recovery.requestReset : resendConfirmation,
    resendIn: cooldown.seconds,
    canGoBack: steps.canGoBack,
    back: () => move(steps.pop),
    push: (next: AccessStep) => move(() => steps.push(next)),
    swap: (next: AccessStep) => move(() => steps.swap(next)),
  };
}

export type AccessState = ReturnType<typeof useAccess>;
