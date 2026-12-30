import type { AgendaSession } from '@hitaru/core';
import { Text } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { ScreenStatus } from '@/components/ScreenStatus';

interface DayTrainingsProps {
  /** null enquanto carrega. */
  sessions: AgendaSession[] | null;
  error: string | null;
  children: (session: AgendaSession) => ReactNode;
}

/** Os treinos do dia escolhido. */
export function DayTrainings({ sessions, error, children }: DayTrainingsProps) {
  if (!sessions) return <ScreenStatus error={error} />;
  if (sessions.length === 0) return <Text color="textMuted">Nenhum treino neste dia.</Text>;
  return (
    <>
      {sessions.map(children)}
      <Text variant="caption" color="textMuted">
        Toque num treino para mudar ou apagar.
      </Text>
    </>
  );
}
