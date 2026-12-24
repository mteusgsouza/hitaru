import type { CardTemplate, StudyReport } from '@hitaru/core';
import { makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { useWideLayout } from '@/shared/useWideLayout';
import { ExamsSection } from './ExamsSection';
import { ImmersionSection } from './ImmersionSection';
import { SteadinessSection } from './SteadinessSection';
import { StudySection } from './StudySection';

/** Os blocos do relatório: um embaixo do outro no celular, em duas colunas no desktop. */
export function ReportSections({ report, onMode }: { report: StudyReport; onMode: (template: CardTemplate) => void }) {
  const styles = useStyles();
  const wide = useWideLayout();
  const immersion = <ImmersionSection immersion={report.immersion} unit={report.unit} />;
  const study = <StudySection report={report} onMode={onMode} />;
  const steadiness = <SteadinessSection report={report} />;
  const exams = <ExamsSection exams={report.exams} />;
  if (!wide) {
    return (
      <>
        {immersion}
        {study}
        {steadiness}
        {exams}
      </>
    );
  }
  return (
    <View style={styles.columns}>
      <View style={styles.column}>
        {immersion}
        {exams}
      </View>
      <View style={styles.column}>
        {study}
        {steadiness}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing(4) },
  column: { flex: 1, gap: t.spacing(4) },
}));
