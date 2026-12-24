import { DomainError } from '@hitaru/core';
import { useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import type { useAction } from '@/shared/useAction';

/** sent = conta criada agora; missing = tentou entrar sem ter confirmado; resent = pediu outro link. */
type ConfirmationState = 'sent' | 'missing' | 'resent' | null;

const isUnconfirmed = (e: unknown) => e instanceof DomainError && e.code === 'email_not_confirmed';

/** O link que confirma o e-mail do cadastro: quando avisar e quando oferecer outro. */
export function useConfirmation(run: ReturnType<typeof useAction>['run'], email: string) {
  const { resendConfirmation } = useServices();
  const [state, setState] = useState<ConfirmationState>(null);

  return {
    /** O que a tela mostra. */
    view: {
      confirming: state === 'sent' || state === 'resent',
      resent: state === 'resent',
      canResend: state !== null,
      resend: () =>
        run(async () => {
          await resendConfirmation.execute(email);
          setState('resent');
        }),
    },
    sent: () => setState('sent'),
    clear: () => setState(null),
    /** Uma falha ao entrar pode ser só a falta da confirmação. Devolve o próprio erro. */
    check: (e: unknown) => {
      if (isUnconfirmed(e)) setState('missing');
      return e;
    },
  };
}
