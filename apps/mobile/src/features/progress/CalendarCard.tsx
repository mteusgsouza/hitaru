import { ACTIVITY_KINDS } from '@hitaru/core';
import { CALENDAR_LEVELS, CalendarMarks, MonthCalendar, Surface, Text, makeStyles, useTheme, type CalendarLevel } from '@hitaru/ui';
import { View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import { ACTIVITY_LABELS, ACTIVITY_MARKS, LEVEL_LABELS, WEEKDAY_NAMES, calendarCells } from '@/shared/activityLabels';
import { formatMonth, formatNumericDay } from '@/shared/reportText';
import type { ReportState } from './useReport';

interface CalendarCardProps {
  state: ReportState;
  /** O dia aberto ao lado, nas telas largas. */
  selected?: Date;
  onSelect: (date: Date) => void;
}

export function CalendarCard({ state, selected, onSelect }: CalendarCardProps) {
  const styles = useStyles();
  if (!state.calendar) return null;
  const { offset, days } = calendarCells(state.calendar, state.now);
  const open = (id: string) => {
    const day = days.find((d) => d.id === id);
    if (day) onSelect(day.date);
  };
  return (
    <Surface style={styles.card}>
      <Stepper title={formatMonth(state.calendar.month)} what="Mês" onStep={state.stepMonth}
        canGoForward={state.canStepMonthForward} />
      <MonthCalendar weekdays={WEEKDAY_NAMES} offset={offset} days={days}
        selected={selected ? formatNumericDay(selected) : null} onSelect={open} />
      <Legend />
    </Surface>
  );
}

const LEVELS: CalendarLevel[] = [0, 1, 2, 3];

function Legend() {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <>
      <View style={styles.legend}>
        {ACTIVITY_KINDS.map((kind) => (
          <View key={kind} style={styles.item}>
            <CalendarMarks marks={[ACTIVITY_MARKS[kind]]} />
            <Text variant="caption" color="textMuted">
              {ACTIVITY_LABELS[kind]}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        {LEVELS.map((level) => (
          <View key={level} style={styles.item}>
            <View style={[styles.swatch, { backgroundColor: colors[CALENDAR_LEVELS[level].background] }]} />
            <Text variant="caption" color="textMuted">
              {LEVEL_LABELS[level]}
            </Text>
          </View>
        ))}
      </View>
    </>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(3) },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: t.spacing(3), rowGap: t.spacing(1) },
  item: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(1.5) },
  swatch: { width: 12, height: 12, borderRadius: 4, borderWidth: 1, borderColor: t.colors.borderStrong },
}));
