import type { CardTemplate, ModeReport, StudyReport } from '@hitaru/core';
import { Chip, StatBars, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { formatCount, percent } from '@/shared/format';
import { MASTERED_HINT, MODE_LABELS } from '@/shared/labels';
import { UNIT_LABELS, bucketLabel, formatDuration, highest } from '@/shared/reportText';
import { ChartTitle, ReportSection, SectionEmpty } from './ReportSection';

interface StudySectionProps {
  report: StudyReport;
  onMode: (template: CardTemplate) => void;
}

/** Um modo por vez: as métricas de modos diferentes não se somam. */
export function StudySection({ report, onMode }: StudySectionProps) {
  const styles = useStyles();
  const { study, templates, unit } = report;
  const empty = (
    <SectionEmpty message="Nenhuma resposta neste período. Estude um deck para ver tempo e acertos."
      action="Ver meus decks" href="/decks" />
  );
  if (!study) return <ReportSection title="Estudo">{empty}</ReportSection>;
  const bars = study.bars.map((b) => ({ label: bucketLabel(unit, b), value: b.answers }));
  return (
    <ReportSection title="Estudo" note="um modo por vez">
      <View style={styles.wrap}>
        {templates.map((t) => (
          <Chip key={t} label={MODE_LABELS[t]} selected={t === study.template} onPress={() => onMode(t)} />
        ))}
      </View>
      {study.answers === 0 ? empty : (
        <>
          <View style={styles.stats}>
            {statsOf(study).map(({ label, value }) => (
              <View key={label} style={styles.stat}>
                <Text variant="heading">{value}</Text>
                <Text variant="caption" color="textMuted">
                  {label}
                </Text>
              </View>
            ))}
          </View>
          <Text variant="caption" color="textMuted">
            {MASTERED_HINT}
          </Text>
          <ChartTitle>{`Respostas por ${UNIT_LABELS[unit]}`}</ChartTitle>
          <StatBars data={bars} label={`Respostas por ${UNIT_LABELS[unit]}`} height={96} showValues highlight={highest(bars)} />
        </>
      )}
    </ReportSection>
  );
}

const statsOf = (study: ModeReport) => [
  { label: 'tempo', value: formatDuration(study.timeMs) },
  { label: 'respostas', value: formatCount(study.answers) },
  { label: 'acertos nas revisões', value: study.retention === null ? '—' : percent(study.retention) },
  { label: 'cards novos', value: formatCount(study.newCards) },
  { label: 'dominados', value: formatCount(study.mastered) },
];

const useStyles = makeStyles((t) => ({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
  stats: { flexDirection: 'row', flexWrap: 'wrap', rowGap: t.spacing(2) },
  stat: { width: '33.33%' },
}));
