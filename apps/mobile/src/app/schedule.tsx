import type { AgendaSession, TrainingPlanId } from '@hitaru/core';
import { IconButton, Text } from '@hitaru/ui';
import { useState } from 'react';
import { BackHeader, SectionHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { RemindersSection } from '@/features/reminders/RemindersSection';
import { DayTrainings } from '@/features/schedule/DayTrainings';
import { SessionRow } from '@/features/schedule/SessionRow';
import { TrainingForm } from '@/features/schedule/TrainingForm';
import { useAgenda } from '@/features/schedule/useAgenda';
import { WeekStrip } from '@/features/schedule/WeekStrip';

export default function ScheduleScreen() {
  const agenda = useAgenda();
  /** O formulário aberto: um treino novo ou um que já existe. */
  const [editing, setEditing] = useState<TrainingPlanId | 'new' | null>(null);
  const edit = (target: typeof editing) => {
    agenda.clearError();
    setEditing(target);
  };
  const pickDay = (day: Date) => {
    // O treino aberto pode nem existir no outro dia; um novo continua sendo escrito.
    if (editing !== 'new') edit(null);
    agenda.setDay(day);
  };
  const form = { decks: agenda.decks, busy: agenda.busy, error: agenda.error, onClose: () => edit(null) };
  const session = (item: AgendaSession) => {
    const { plan } = item;
    if (editing !== plan.id) return <SessionRow key={plan.id} session={item} onPress={() => edit(plan.id)} />;
    return (
      <TrainingForm key={plan.id} {...form} plan={plan} onSave={(draft) => agenda.savePlan(draft, plan.id)}
        onRemove={() => agenda.removePlan(plan.id)} />
    );
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader trailing={<IconButton icon="plus" label="Novo treino" onPress={() => edit('new')} />} />
      <Text variant="title" accessibilityRole="header">
        Agenda
      </Text>
      <WeekStrip week={agenda.week} selected={agenda.day} plans={agenda.plans} onSelect={pickDay} />
      {agenda.error && agenda.sessions && !editing ? <Text color="accent">{agenda.error}</Text> : null}
      {editing === 'new' ? <TrainingForm {...form} onSave={agenda.savePlan} /> : null}
      <SectionHeader title="Treinos do dia" />
      <DayTrainings sessions={agenda.sessions} error={agenda.error}>
        {session}
      </DayTrainings>
      <RemindersSection remind={agenda.remind} onRemind={agenda.setRemind} challenges={agenda.challenges} />
    </Screen>
  );
}
