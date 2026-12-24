import type { Evolution, EvolutionPeriod } from '@hitaru/core';
import { SegmentedControl, StatBars, Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { monthShort, percent } from '@/shared/format';
import { MASTERED_HINT, WEEKDAY_SHORT } from '@/shared/labels';

const PERIODS: { value: EvolutionPeriod; label: string }[] = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
];

function barLabel(period: EvolutionPeriod, start: Date): string {
  if (period === 'week') return (WEEKDAY_SHORT[start.getDay()] ?? '').charAt(0);
  if (period === 'month') return monthShort(start);
  return `T${Math.floor(start.getMonth() / 3) + 1}`;
}

interface EvolutionCardProps {
  evolution: Evolution;
  period: EvolutionPeriod;
  onPeriod: (period: EvolutionPeriod) => void;
}

export function EvolutionCard({ evolution, period, onPeriod }: EvolutionCardProps) {
  const styles = useStyles();
  const { mastered, retention, bars, current } = evolution;
  const data = bars.map((b) => ({ label: barLabel(evolution.period, b.start), value: b.value }));

  return (
    <Surface style={styles.card}>
      <View style={styles.top}>
        <Text variant="heading" accessibilityRole="header">
          Evolução
        </Text>
        <SegmentedControl options={PERIODS} value={period} onChange={onPeriod} />
      </View>
      <View style={styles.stats}>
        <Text variant="caption" color="textMuted">
          <Text variant="heading">{mastered}</Text> cards dominados
        </Text>
        <Text variant="caption" color="textMuted">
          <Text variant="heading">{retention === null ? '—' : percent(retention)}</Text> acertos nas revisões
        </Text>
      </View>
      <StatBars data={data} label="Cards dominados por período" height={78} highlight={current} />
      <Text variant="caption" color="textMuted">
        {MASTERED_HINT}
      </Text>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(2.5) },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: t.spacing(2) },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: t.spacing(4) },
}));
