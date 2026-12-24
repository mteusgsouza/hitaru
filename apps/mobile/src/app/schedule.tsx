import { IconButton, Text } from '@hitaru/ui';
import { useState } from 'react';
import { BackHeader, SectionHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { RemindersSection } from '@/features/reminders/RemindersSection';
import { SessionRow } from '@/features/schedule/SessionRow';
import { TrainingForm } from '@/features/schedule/TrainingForm';
import { useAgenda } from '@/features/schedule/useAgenda';
import { WeekStrip } from '@/features/schedule/WeekStrip';

export default function ScheduleScreen() {
  const agenda = useAgenda();
  const [creating, setCreating] = useState(false);

  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader trailing={<IconButton icon="plus" label="Novo treino" onPress={() => setCreating(true)} />} />
      <Text variant="title" accessibilityRole="header">
        Agenda
      </Text>
      <WeekStrip week={agenda.week} selected={agenda.day} plans={agenda.plans} onSelect={agenda.setDay} />
      {agenda.error ? <Text color="accent">{agenda.error}</Text> : null}
      {creating ? <TrainingForm decks={agenda.decks} onSave={agenda.addPlan} onClose={() => setCreating(false)} /> : null}
      <SectionHeader title="Treinos do dia" />
      {agenda.sessions === null ? <ScreenStatus /> : null}
      {agenda.sessions?.length === 0 ? <Text color="textMuted">Nenhum treino neste dia.</Text> : null}
      {agenda.sessions?.map((session) => <SessionRow key={session.plan.id} session={session} />)}
      <RemindersSection remind={agenda.remind} onRemind={agenda.setRemind} challenges={agenda.challenges} />
    </Screen>
  );
}
