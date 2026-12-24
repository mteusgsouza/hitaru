import type { AgendaSession, SessionStatus } from '@hitaru/core';
import { Badge, Surface, Text, makeStyles, type Tone } from '@hitaru/ui';
import { View } from 'react-native';

const STATUS: Record<SessionStatus, { label: string; tone: Tone }> = {
  done: { label: 'Feito', tone: 'success' },
  upcoming: { label: 'Em breve', tone: 'primary' },
  missed: { label: 'Não feito', tone: 'neutral' },
};

export function SessionRow({ session }: { session: AgendaSession }) {
  const styles = useStyles();
  const { plan, status } = session;
  return (
    <Surface padding={14} style={styles.row}>
      <View style={styles.time}>
        <Text variant="heading">{plan.time}</Text>
        <Text variant="caption" color="textMuted">
          {plan.durationMinutes} min
        </Text>
      </View>
      <Text weight="semibold" style={styles.name}>
        {plan.name}
      </Text>
      <View>
        <Badge {...STATUS[status]} />
      </View>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3.5) },
  time: { minWidth: 52, alignItems: 'center' },
  name: { flex: 1 },
}));
