import { Button, Text } from '@hitaru/ui';
import { router } from 'expo-router';

/** Publicar e denunciar pedem conta; explorar e adicionar, não. */
export function SignInPrompt({ reason }: { reason: string }) {
  return (
    <>
      <Text color="textMuted">{reason}</Text>
      <Button title="Entrar ou criar conta" variant="accent" onPress={() => router.push('/account')} />
    </>
  );
}
