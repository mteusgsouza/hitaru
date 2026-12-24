import { Button, Text, ToggleRow } from '@hitaru/ui';
import { Linking } from 'react-native';
import { SectionHeader } from '@/components/Headers';
import { REMIND_BEFORE_MINUTES } from '@/features/schedule/planDraft';
import { useReminders } from './useReminders';

interface RemindersSectionProps {
  /** Lembrete dos treinos: faz parte de cada treino, e vale em todos os aparelhos. */
  remind: boolean;
  onRemind: (on: boolean) => Promise<void>;
}

export function RemindersSection({ remind, onRemind }: RemindersSectionProps) {
  const { status, change, reload, error } = useReminders();
  if (!status) return null;
  const { supported, permitted, streak, challenge } = status;
  const setRemind = async (on: boolean) => {
    await onRemind(on);
    await reload();
  };
  return (
    <>
      <SectionHeader title="Lembretes" />
      <ToggleRow title={`Lembrar ${REMIND_BEFORE_MINUTES} min antes`} checked={remind} onChange={setRemind}
        description={supported ? 'Notificação em cada treino' : 'Chega no app do celular, com a mesma conta'} />
      {supported ? (
        <>
          <ToggleRow title="Aviso de sequência" description="Às 21:00 se ainda não estudou nem registrou nada no dia" checked={streak}
            onChange={(on) => change({ streak: on })} />
          <ToggleRow title="Desafio da semana" description="Sexta, 20:00, se ainda faltar" checked={challenge}
            onChange={(on) => change({ challenge: on })} />
        </>
      ) : null}
      {supported && !permitted ? <PermissionHint /> : null}
      {error ? <Text color="accent">{error}</Text> : null}
    </>
  );
}

function PermissionHint() {
  return (
    <>
      <Text variant="caption" color="textMuted">
        As notificações do Hitaru estão desligadas neste aparelho.
      </Text>
      <Button title="Abrir ajustes" variant="secondary" onPress={() => void Linking.openSettings()} />
    </>
  );
}
