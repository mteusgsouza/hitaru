import { useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useConfirmation } from './useConfirmation';
import { isOtherAccount, useSocialLogin } from './useSocialLogin';

/** Criar, entrar, pedir o código de senha nova e usá-lo. */
export type AccountMode = 'signUp' | 'signIn' | 'forgot' | 'reset';

/** Criar conta ou entrar. `onSignedIn` só é chamado com a pessoa já dentro da conta. */
export function useAccountForm(onSignedIn: () => void | Promise<void>, initialMode: AccountMode = 'signUp') {
  const { signIn, signUp, requestPasswordReset, resetPassword } = useServices();
  const { run, error, busy, clearError } = useAction();
  const social = useSocialLogin(run, onSignedIn);
  const [mode, setMode] = useState<AccountMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const confirmation = useConfirmation(run, email);
  /** O aparelho tem dados de outra conta: só continua se a pessoa aceitar apagá-los. */
  const [conflict, setConflict] = useState(false);

  const goTo = (next: AccountMode) => {
    setMode(next);
    confirmation.clear();
    setConflict(false);
    setCode('');
    if (next === 'forgot') setPassword('');
    clearError();
  };

  /** `null` = falta confirmar o e-mail. */
  const attempt = (creating: boolean, replaceData: boolean) =>
    (creating ? signUp : signIn).execute({ email, password }, { replaceData }).catch((e: unknown) => {
      if (isOtherAccount(e)) return 'conflict' as const;
      throw confirmation.check(e);
    });

  const enter = async (creating: boolean, replaceData: boolean) => {
    const result = await attempt(creating, replaceData);
    setConflict(result === 'conflict');
    if (result === 'conflict') return;
    if (result) {
      // Quem sair depois não deve achar a senha já preenchida.
      setPassword('');
      return onSignedIn();
    }
    confirmation.sent();
    setMode('signIn');
  };

  const submit = (replaceData = false) =>
    run(async () => {
      if (mode === 'forgot') {
        await requestPasswordReset.execute(email);
        return goTo('reset');
      }
      if (mode === 'reset') {
        await resetPassword.execute({ email, password }, code);
        // O código só vale uma vez: daqui em diante é entrar com a senha nova.
        setMode('signIn');
      }
      return enter(mode === 'signUp', replaceData);
    });

  return {
    mode, email, password, code, error, busy, ...confirmation.view,
    conflict: conflict || social.conflict,
    providers: social.providers,
    enterWith: social.start,
    setEmail, setPassword, setCode, goTo,
    submit: () => submit(),
    replaceAndSubmit: () => (social.conflict ? social.replace() : submit(true)),
    cancelReplace: () => {
      setConflict(false);
      social.cancel();
    },
  };
}

export type AccountFormState = ReturnType<typeof useAccountForm>;
