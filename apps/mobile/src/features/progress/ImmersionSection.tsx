import type { BucketUnit, StudyReport } from '@hitaru/core';
import { KanjiTile, ProgressBar, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { plural } from '@/shared/format';
import { KIND_GLYPHS, KIND_LABELS, formatMinutes } from '@/shared/immersionLabels';
import { UNIT_LABELS } from '@/shared/reportText';
import { ComprehensionBars } from './ComprehensionBars';
import { ChartTitle, ReportSection, SectionEmpty } from './ReportSection';

export function ImmersionSection({ immersion, unit }: { immersion: StudyReport['immersion']; unit: BucketUnit }) {
  if (immersion.entries === 0) {
    return (
      <ReportSection title="Imersão">
        <SectionEmpty message="Nada no diário neste período. Registre o que você viu, ouviu ou leu em japonês."
          action="Registrar no diário" href="/entry/form" />
      </ReportSection>
    );
  }
  return (
    <ReportSection title="Imersão" note={plural(immersion.phrases, 'frase capturada', 'frases capturadas')}>
      <KindBars byKind={immersion.byKind} />
      <Works works={immersion.works} />
      <ChartTitle>{`Compreensão por ${UNIT_LABELS[unit]}`}</ChartTitle>
      {immersion.comprehension.length > 0 ? (
        <ComprehensionBars counts={immersion.comprehension} unit={unit} />
      ) : (
        <Text color="textMuted">Diga em cada registro quanto você entendeu para acompanhar aqui.</Text>
      )}
    </ReportSection>
  );
}

function KindBars({ byKind }: Pick<StudyReport['immersion'], 'byKind'>) {
  const styles = useStyles();
  const longest = byKind[0]?.minutes ?? 1;
  return (
    <>
      <ChartTitle>Tempo por tipo</ChartTitle>
      {byKind.map(({ kind, minutes }) => (
        <View key={kind} style={styles.kind}>
          <View style={styles.between}>
            <Text>{KIND_LABELS[kind]}</Text>
            <Text color="textMuted">{formatMinutes(minutes)}</Text>
          </View>
          <ProgressBar label={KIND_LABELS[kind]} value={minutes / longest} tone="link" />
        </View>
      ))}
    </>
  );
}

function Works({ works }: Pick<StudyReport['immersion'], 'works'>) {
  const styles = useStyles();
  return (
    <>
      <ChartTitle>Obras com mais tempo</ChartTitle>
      {works.map((work) => (
        <View key={`${work.kind}:${work.title}`} style={styles.work}>
          <KanjiTile {...KIND_GLYPHS[work.kind]} size={32} />
          <Text weight="semibold" style={styles.name}>
            {work.title}
          </Text>
          <Text color="textMuted">{formatMinutes(work.minutes)}</Text>
        </View>
      ))}
    </>
  );
}

const useStyles = makeStyles((t) => ({
  kind: { gap: t.spacing(1) },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  work: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(2.5) },
  name: { flex: 1 },
}));
