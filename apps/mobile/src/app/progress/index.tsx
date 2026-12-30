import { Button, Icon, Text, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { CalendarCard } from '@/features/progress/CalendarCard';
import { DayDetail } from '@/features/progress/DayDetail';
import { ExportPanel } from '@/features/progress/ExportPanel';
import { PeriodPicker } from '@/features/progress/PeriodPicker';
import { ReportSections } from '@/features/progress/ReportSections';
import { SummaryCard } from '@/features/progress/SummaryCard';
import { useReport, type ReportState } from '@/features/progress/useReport';
import { openScreen } from '@/navigation/openScreen';
import { dayParam } from '@/shared/reportText';
import { useWideLayout } from '@/shared/useWideLayout';

export default function ProgressScreen() {
  const state = useReport();
  const wide = useWideLayout();
  const [exporting, setExporting] = useState(false);
  const { report, error, now } = state;
  const toggle = (
    <Button title="Exportar" variant="secondary" fullWidth={false} icon={<Icon name="download" size={18} />}
      accessibilityState={{ expanded: exporting }} onPress={() => setExporting(!exporting)} />
  );
  return (
    <Screen edges={['top', 'bottom']} wide={wide}>
      <BackHeader trailing={toggle} />
      <View>
        <Text variant="caption" color="textMuted">
          Seu tempo de japonês
        </Text>
        <Text variant="title" accessibilityRole="header">
          Relatórios
        </Text>
      </View>
      {exporting ? <ExportPanel span={state.span} onDone={() => setExporting(false)} /> : null}
      <PeriodPicker state={state} />
      {report ? (
        <>
          {error ? <Text color="accent">{error}</Text> : null}
          <SummaryCard report={report} now={now} />
          {wide ? <CalendarWithDay state={state} /> : <CalendarCard state={state} onSelect={openDay} />}
          <ReportSections report={report} onMode={state.pickMode} />
        </>
      ) : (
        <ScreenStatus error={error} />
      )}
    </Screen>
  );
}

const openDay = (date: Date) => openScreen({ pathname: '/progress/[date]', params: { date: dayParam(date) } });

function CalendarWithDay({ state }: { state: ReportState }) {
  const styles = useStyles();
  const [day, setDay] = useState(state.now);
  return (
    <View style={styles.row}>
      <View style={styles.calendar}>
        <CalendarCard state={state} selected={day} onSelect={setDay} />
      </View>
      <View style={styles.day}>
        <DayDetail date={day} now={state.now} titleVariant="heading" />
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing(5) },
  calendar: { flex: 3 },
  day: { flex: 2 },
}));
