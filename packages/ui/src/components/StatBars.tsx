import { View } from 'react-native';
import { makeStyles } from '../theme/makeStyles';
import { Text } from './Text';

export interface StatBar {
  label: string;
  value: number;
}

export interface StatBarsProps {
  data: readonly StatBar[];
  /** Descrição do gráfico para leitores de tela. */
  label: string;
  height?: number;
}

const MIN_BAR = 4;
const LABEL_SPACE = 20;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: t.spacing(1.5) },
  column: { flex: 1, alignItems: 'center', gap: t.spacing(1) },
  bar: { alignSelf: 'stretch', borderRadius: 4, backgroundColor: t.colors.chartBar },
  current: { backgroundColor: t.colors.accent },
}));

/** Barras simples; a última (período atual) vem destacada. */
export function StatBars({ data, label, height = 80 }: StatBarsProps) {
  const styles = useStyles();
  const max = Math.max(1, ...data.map((d) => d.value));
  const summary = data.map((d) => `${d.label}: ${d.value}`).join(', ');

  return (
    <View accessible accessibilityLabel={`${label}. ${summary}`} style={[styles.row, { height }]}>
      {data.map((item, index) => (
        <View key={`${item.label}-${index}`} style={styles.column}>
          <View
            testID="stat-bar"
            style={[
              styles.bar,
              index === data.length - 1 && styles.current,
              { height: Math.max(MIN_BAR, Math.round((item.value / max) * (height - LABEL_SPACE))) },
            ]}
          />
          <Text variant="caption" color="textMuted">
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
