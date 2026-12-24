import { Button, Text } from '@hitaru/ui';
import { router } from 'expo-router';

/** Publicar, denunciar e exportar relatórios pedem conta; explorar e adicionar, não. Ao entrar, a pessoa volta para cá. */
export function SignInPrompt({ reason }: { reason: string }) {
  return (
    <>
      <Text color="textMuted">{reason}</Text>
      <Button title="Entrar ou criar conta" size="compact" trailingIcon="arrowRight"
        onPress={() => router.push({ pathname: '/account', params: { back: '1' } })} />
    </>
  );
}
