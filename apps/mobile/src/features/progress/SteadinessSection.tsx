import type { StudyReport } from '@hitaru/core';
import { StatBars, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { plural } from '@/shared/format';
import { highest, hourBars, weekdayBars } from '@/shared/reportText';
import { ChartTitle, ReportSection, SectionEmpty } from './ReportSection';

const BY_WEEKDAY = 'Minutos por dia da semana, em média';
const BY_HOUR = 'Minutos de cards por horário';

export function SteadinessSection({ report }: { report: StudyReport }) {
  const styles = useStyles();
  const { steadiness, totals } = report;
  const weekdays = weekdayBars(steadiness.byWeekday);
  const hours = hourBars(steadiness.byHour);
  return (
    <ReportSection title="Constância">
      <View style={styles.streaks}>
        <View style={[styles.streak, styles.current]}>
          <Text variant="heading">{plural(steadiness.current, 'dia', 'dias')}</Text>
          <Text variant="caption" color="onAccentSoft">
            sequência atual
          </Text>
        </View>
        <View style={[styles.streak, styles.longest]}>
          <Text variant="heading">{plural(steadiness.longest, 'dia', 'dias')}</Text>
          <Text variant="caption">maior sequência</Text>
        </View>
      </View>
      {totals.activeDays === 0 ? (
        <SectionEmpty
          message="Nenhum dia ativo neste período. Um card, um registro no diário, um simulado ou uma frase do desafio já conta."
          action="Ir para Hoje" href="/" />
      ) : null}
      {highest(weekdays) >= 0 ? (
        <>
          <ChartTitle>{BY_WEEKDAY}</ChartTitle>
          <StatBars data={weekdays} label={BY_WEEKDAY} height={96} showValues highlight={highest(weekdays)} />
        </>
      ) : null}
      {highest(hours) >= 0 ? (
        <>
          <ChartTitle>{BY_HOUR}</ChartTitle>
          <StatBars data={hours} label={BY_HOUR} height={96} showValues highlight={highest(hours)} />
        </>
      ) : null}
    </ReportSection>
  );
}

const useStyles = makeStyles((t) => ({
  streaks: { flexDirection: 'row', gap: t.spacing(2.5) },
  streak: { flex: 1, borderRadius: t.radii.md, paddingVertical: t.spacing(2.5), paddingHorizontal: t.spacing(3) },
  current: { backgroundColor: t.colors.accentSoft },
  longest: { backgroundColor: t.colors.surfaceMuted },
}));
