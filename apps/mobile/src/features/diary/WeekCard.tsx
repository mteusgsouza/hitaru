import type { WeeklyImmersion } from '@hitaru/core';
import { Chip, Reveal, StatBars, Surface, Text, dimOnPress, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { plural } from '@/shared/format';
import { formatMinutes } from '@/shared/immersionLabels';
import { WEEKDAY_SHORT } from '@/shared/labels';

export const GOAL_OPTIONS = [30, 60, 120, 180, 300];

interface WeekCardProps {
  week: WeeklyImmersion;
  now: Date;
  onGoal: (minutes: number) => void;
}

/** Minutos da semana contra a meta, que se ajusta aqui mesmo. */
export function WeekCard({ week, now, onGoal }: WeekCardProps) {
  const styles = useStyles();
  const [editing, setEditing] = useState(false);
  const bars = week.days.map((d) => ({ label: (WEEKDAY_SHORT[d.date.getDay()] ?? '').charAt(0), value: d.minutes }));
  const today = week.days.findIndex((d) => d.date.toDateString() === now.toDateString());

  return (
    <View style={styles.root}>
      <Surface tone="inverse" style={styles.card}>
        <View style={styles.top}>
          <View>
            <Text variant="caption" color="inverseMuted">
              Imersão nesta semana
            </Text>
            <Text variant="title" color="onInverse">
              {formatMinutes(week.totalMinutes)}{' '}
              <Text color="inverseMuted">de {formatMinutes(week.goalMinutes)}</Text>
            </Text>
          </View>
          <Text variant="caption" color="inverseMuted">
            {plural(week.phraseCount, 'frase capturada', 'frases capturadas')}
          </Text>
        </View>
        <StatBars data={bars} label="Minutos por dia" height={64} highlight={today} onInverse />
        <Pressable accessibilityRole="button" onPress={() => setEditing(!editing)} hitSlop={10} style={dimOnPress()}>
          <Text variant="caption" weight="semibold" color="inverseAccent">
            {editing ? 'Fechar' : 'Ajustar meta'}
          </Text>
        </Pressable>
      </Surface>
      {editing ? (
        <Reveal style={styles.goals}>
          {GOAL_OPTIONS.map((minutes) => (
            <Chip key={minutes} label={formatMinutes(minutes)} selected={week.goalMinutes === minutes}
              onPress={() => onGoal(minutes)} />
          ))}
        </Reveal>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(2) },
  card: { gap: t.spacing(3) },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  goals: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
