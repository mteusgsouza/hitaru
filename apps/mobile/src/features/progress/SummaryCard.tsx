import type { StudyReport } from '@hitaru/core';
import { Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { comparisonText, formatDuration } from '@/shared/reportText';

export function SummaryCard({ report, now }: { report: StudyReport; now: Date }) {
  const styles = useStyles();
  const { totals } = report;
  const parts = [
    { label: 'Cards', ms: totals.cardsMs },
    { label: 'Imersão', ms: totals.immersionMs },
    { label: 'Simulados', ms: totals.examsMs },
  ];
  return (
    <Surface tone="inverse" style={styles.card}>
      <View style={styles.top}>
        <View>
          <Text variant="caption" color="inverseMuted">
            Tempo total
          </Text>
          <Text variant="display" color="onInverse">
            {formatDuration(totals.totalMs)}
          </Text>
        </View>
        <View style={styles.right}>
          <Text variant="heading" color="onInverse">
            {totals.activeDays}
          </Text>
          <Text variant="caption" color="inverseMuted">
            {totals.activeDays === 1 ? 'dia ativo' : 'dias ativos'}
          </Text>
        </View>
      </View>
      <Text variant="caption" color="inverseMuted">
        {comparisonText(report, now)}
      </Text>
      <View style={styles.parts}>
        {parts.map(({ label, ms }) => (
          <View key={label} style={styles.part}>
            <Text variant="heading" color="onInverse">
              {formatDuration(ms)}
            </Text>
            <Text variant="caption" color="inverseMuted">
              {label}
            </Text>
          </View>
        ))}
      </View>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(3) },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  right: { alignItems: 'flex-end' },
  parts: {
    flexDirection: 'row',
    gap: t.spacing(2.5),
    paddingTop: t.spacing(3),
    borderTopWidth: 1,
    borderTopColor: t.colors.inverseTrack,
  },
  part: { flex: 1 },
}));
