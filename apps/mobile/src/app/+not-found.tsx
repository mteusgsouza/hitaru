import { Button, EmptyState } from '@hitaru/ui';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';

/** Um link antigo ou digitado errado. */
export default function NotFoundScreen() {
  return (
    <Screen edges={['top', 'bottom']}>
      <EmptyState glyph="迷" title="Esta página não existe" message="O endereço pode ter mudado."
        action={<Button title="Ir para Hoje" variant="accent" onPress={() => router.replace('/')} />} />
    </Screen>
  );
}
