import type { SocialProvider } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import type { AccessState } from './useAccess';

const LABELS: Record<SocialProvider, string> = { google: 'Continuar com Google', apple: 'Continuar com Apple' };

/** Serve para entrar e para criar a conta. Some quando nenhum serviço está configurado. */
export function SocialButtons({ access }: { access: AccessState }) {
  if (access.providers.length === 0) return null;
  return (
    <>
      {access.providers.map((provider) => (
        <Button key={provider} title={LABELS[provider]} variant="secondary" size="compact" fullWidth disabled={access.busy}
          onPress={() => access.enterWith(provider)} />
      ))}
      <Text variant="caption" color="textMuted">
        Ou com e-mail:
      </Text>
    </>
  );
}
