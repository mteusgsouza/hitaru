import { Button, EmptyState, Reveal, Text } from '@hitaru/ui';
import { goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { primaryKeys } from '@/features/shortcuts/keys';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import { plural } from '@/shared/format';

interface SessionDoneProps {
  answered: number;
  modeLabel: string;
  error: string | null;
}

export function SessionDone({ answered, modeLabel, error }: SessionDoneProps) {
  useShortcuts({ ...primaryKeys(goBack), Escape: goBack });
  return (
    <Screen edges={['top', 'bottom']} footer={<Button title="Concluir" onPress={goBack} />}>
      {error ? <Text color="accent">{error}</Text> : null}
      <Reveal motion={answered > 0 ? 'celebrate' : 'fade'}>
        <EmptyState
          glyph="完"
          title={answered > 0 ? 'Sessão concluída!' : 'Nada para estudar agora'}
          message={
            answered > 0
              ? `${plural(answered, 'resposta', 'respostas')} no modo ${modeLabel}.`
              : 'Volte mais tarde ou adicione outro deck.'
          }
        />
      </Reveal>
    </Screen>
  );
}
