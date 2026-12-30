import type { ReminderSettings, ReminderStatus } from '@hitaru/core';
import { Button, Text, ToggleRow } from '@hitaru/ui';
import { Linking } from 'react-native';
import { Section } from '@/components/Section';
import { REMIND_BEFORE_MINUTES } from '@/features/schedule/planDraft';
import { useReminders } from './useReminders';

interface RemindersSectionProps {
  /** Lembrete dos treinos: faz parte de cada treino, e vale em todos os aparelhos. null = ainda não há treinos. */
  remind: boolean | null;
  onRemind: (on: boolean) => Promise<unknown>;
  /** Com os desafios desligados, não há do que avisar. */
  challenges: boolean;
}

export function RemindersSection({ remind, onRemind, challenges }: RemindersSectionProps) {
  const { status, change, reload, error } = useReminders();
  if (!status || (!status.supported && remind === null)) return null;
  const setRemind = async (on: boolean) => {
    await onRemind(on);
    await reload();
  };
  return (
    <Section title="Lembretes">
      {remind === null ? null : (
        <ToggleRow title={`Avisar ${REMIND_BEFORE_MINUTES} min antes de cada treino`} checked={remind} onChange={setRemind}
          description={status.supported ? undefined : 'A notificação chega no celular, no app com a mesma conta'} />
      )}
      {status.supported ? <DeviceReminders status={status} onChange={change} challenges={challenges} /> : null}
      {error ? <Text color="accent">{error}</Text> : null}
    </Section>
  );
}

interface DeviceRemindersProps {
  status: ReminderStatus;
  onChange: (patch: Partial<ReminderSettings>) => void;
  challenges: boolean;
}

/** Os avisos só deste aparelho. */
function DeviceReminders({ status, onChange, challenges }: DeviceRemindersProps) {
  return (
    <>
      <ToggleRow title="Aviso de sequência" description="Às 21:00 se ainda não estudou nem registrou nada no dia" checked={status.streak}
        onChange={(streak) => onChange({ streak })} />
      {challenges ? (
        <ToggleRow title="Aviso dos desafios" description="Sexta às 20:00, se houver desafio por terminar" checked={status.challenge}
          onChange={(challenge) => onChange({ challenge })} />
      ) : null}
      {status.permitted ? null : <PermissionHint />}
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
