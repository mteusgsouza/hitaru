import { DomainError, type SignInResult } from '@hitaru/core';
import { useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';

export type AccountMode = 'signUp' | 'signIn';

/** Criar conta ou entrar. `onSignedIn` só é chamado com a pessoa já dentro da conta. */
export function useAccountForm(onSignedIn: () => void | Promise<void>, initialMode: AccountMode = 'signUp') {
  const { signIn, signUp } = useServices();
  const { run, error, busy } = useAction();
  const [mode, setMode] = useState<AccountMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirming, setConfirming] = useState(false);
  /** O aparelho tem dados de outra conta: só continua se a pessoa aceitar apagá-los. */
  const [conflict, setConflict] = useState(false);

  const attempt = async (replaceData: boolean): Promise<SignInResult | null | 'conflict'> => {
    const useCase = mode === 'signUp' ? signUp : signIn;
    try {
      return await useCase.execute({ email, password }, { replaceData });
    } catch (e) {
      if (e instanceof DomainError && e.code === 'other_account') return 'conflict';
      throw e;
    }
  };

  const submit = (replaceData = false) =>
    run(async () => {
      const result = await attempt(replaceData);
      setConflict(result === 'conflict');
      if (result === 'conflict') return;
      if (result) return onSignedIn();
      setConfirming(true);
      setMode('signIn');
    });

  const switchMode = () => {
    setMode((m) => (m === 'signUp' ? 'signIn' : 'signUp'));
    setConfirming(false);
    setConflict(false);
  };

  return {
    mode, email, password, confirming, conflict, error, busy,
    setEmail, setPassword, switchMode,
    submit: () => submit(),
    replaceAndSubmit: () => submit(true),
    cancelReplace: () => setConflict(false),
  };
}

export type AccountFormState = ReturnType<typeof useAccountForm>;
