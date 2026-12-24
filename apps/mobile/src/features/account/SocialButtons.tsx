import type { SocialProvider } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import type { AccountFormState } from './useAccountForm';

const LABELS: Record<SocialProvider, string> = { google: 'Continuar com Google', apple: 'Continuar com Apple' };

/** Serve para entrar e para criar a conta. Some quando nenhum serviço está configurado. */
export function SocialButtons({ form }: { form: AccountFormState }) {
  const { providers, mode, conflict, busy, enterWith } = form;
  if (providers.length === 0 || conflict || (mode !== 'signIn' && mode !== 'signUp')) return null;
  return (
    <>
      <Text variant="caption" color="textMuted">
        Ou, sem criar senha:
      </Text>
      {providers.map((provider) => (
        <Button key={provider} title={LABELS[provider]} variant="secondary" disabled={busy} onPress={() => enterWith(provider)} />
      ))}
    </>
  );
}
