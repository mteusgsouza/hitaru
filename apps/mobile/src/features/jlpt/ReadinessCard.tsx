import type { JlptDashboard } from '@hitaru/core';
import { ProgressBar, Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { SECTION_LABELS } from '@/shared/jlptLabels';

/** Trunca: 99,9% ainda não é pronto. */
const floorPercent = (value: number) => `${Math.floor(value * 100)}%`;

export function ReadinessCard({ view }: { view: JlptDashboard }) {
  const styles = useStyles();
  return (
    <Surface style={styles.card}>
      <View style={styles.row}>
        <Text weight="bold">Seu preparo para o {view.level}</Text>
        <Text variant="title" color="link">
          {floorPercent(view.readiness)}
        </Text>
      </View>
      {view.sections.map(({ section, readiness }) => {
        const { jp, pt } = SECTION_LABELS[section];
        return (
          <View key={section} style={styles.section}>
            <View style={styles.row}>
              <Text variant="caption">
                {jp} · {pt}
              </Text>
              <Text variant="caption" weight="semibold" color="textMuted">
                {floorPercent(readiness)}
              </Text>
            </View>
            <ProgressBar label={pt} value={readiness} tone={readiness < 0.5 ? 'accent' : 'link'} height={8} />
          </View>
        );
      })}
      <Text variant="caption" color="textMuted">
        Estimativa pelos cards dominados em Reconhecer. Leitura e audição vêm das horas de imersão e não entram no total.
      </Text>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(3.5) },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  section: { gap: t.spacing(1.5) },
}));
