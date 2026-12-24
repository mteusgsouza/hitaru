import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { dimOnPress } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/types';
import { MARK_SIZE, marksPath, marksWidth, type CalendarMark } from './calendarMarks';
import { Text } from './Text';

/** Intensidade do dia: 0 = sem tempo, 3 = o máximo. */
export type CalendarLevel = 0 | 1 | 2 | 3;

export interface MonthCalendarDay {
  id: string;
  day: number;
  /** Texto curto sob o número (ex.: "1h 25"). */
  value: string;
  level: CalendarLevel;
  marks: readonly CalendarMark[];
  /** O dia inteiro para o leitor de tela: data, tempo e atividades. */
  label: string;
  today?: boolean;
  /** Dias que ainda não chegaram. */
  disabled?: boolean;
}

export interface MonthCalendarProps {
  weekdays: readonly string[];
  /** Colunas vazias antes do dia 1. */
  offset: number;
  days: readonly MonthCalendarDay[];
  selected?: string | null;
  onSelect: (id: string) => void;
  /** Só os números, em células baixas: para escolher uma data. */
  compact?: boolean;
}

/** Par fundo/texto de cada intensidade; a legenda usa os mesmos. */
export const CALENDAR_LEVELS: Record<CalendarLevel, { background: keyof ThemeColors; foreground: keyof ThemeColors }> = {
  0: { background: 'surface', foreground: 'text' },
  1: { background: 'primarySoft', foreground: 'text' },
  2: { background: 'chartBar', foreground: 'text' },
  3: { background: 'link', foreground: 'onLink' },
};

const COLUMNS = 7;

const useStyles = makeStyles((t) => ({
  grid: { gap: t.spacing(1) },
  week: { flexDirection: 'row', gap: t.spacing(1) },
  column: { flex: 1, minWidth: 0 },
  weekday: { textAlign: 'center' },
  cell: {
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: t.spacing(1),
    paddingBottom: t.spacing(1.5),
    borderRadius: t.radii.sm,
    borderWidth: 2,
  },
  compact: { minHeight: 42, justifyContent: 'center', paddingTop: 0, paddingBottom: 0 },
  disabled: { opacity: 0.55 },
  value: { fontSize: 10, lineHeight: 12 },
  marks: { height: MARK_SIZE },
}));

/** Mês em grade: cor pela intensidade, tempo por escrito e uma forma por tipo de atividade. */
export function MonthCalendar({ weekdays, offset, days, selected, onSelect, compact = false }: MonthCalendarProps) {
  const styles = useStyles();
  const cells = [...Array.from({ length: offset }, () => null), ...days];
  const weeks = Array.from({ length: Math.ceil(cells.length / COLUMNS) }, (_, row) =>
    Array.from({ length: COLUMNS }, (_, column) => cells[row * COLUMNS + column] ?? null),
  );
  return (
    <View style={styles.grid}>
      <View style={styles.week} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
        {weekdays.map((name) => (
          <Text key={name} variant="caption" weight="semibold" color="textMuted" style={[styles.column, styles.weekday]}>
            {name}
          </Text>
        ))}
      </View>
      {weeks.map((week, row) => (
        <View key={row} style={styles.week}>
          {week.map((day, column) => (
            <View key={column} style={styles.column}>
              {day ? <DayCell day={day} compact={compact} selected={day.id === selected} onPress={() => onSelect(day.id)} /> : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

interface DayCellProps {
  day: MonthCalendarDay;
  selected: boolean;
  compact: boolean;
  onPress: () => void;
}

function DayCell({ day, selected, compact, onPress }: DayCellProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { background, foreground } = CALENDAR_LEVELS[day.level];
  const border = selected ? 'text' : day.today ? 'accent' : day.level === 0 ? 'border' : background;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={day.label}
      accessibilityState={{ selected, disabled: !!day.disabled }}
      disabled={day.disabled}
      onPress={onPress}
      style={dimOnPress([
        styles.cell,
        compact && styles.compact,
        { backgroundColor: colors[background], borderColor: colors[border] },
        day.disabled && styles.disabled,
      ])}
    >
      <Text variant="caption" weight={day.today ? 'bold' : 'medium'} color={foreground}>
        {day.day}
      </Text>
      {compact ? null : <DayActivity day={day} color={foreground} />}
    </Pressable>
  );
}

function DayActivity({ day, color }: { day: MonthCalendarDay; color: keyof ThemeColors }) {
  const styles = useStyles();
  return (
    <>
      <Text numberOfLines={1} color={color} style={styles.value}>
        {day.value}
      </Text>
      <View style={styles.marks}>
        {day.marks.length > 0 ? <CalendarMarks marks={day.marks} color={color} /> : null}
      </View>
    </>
  );
}

export function CalendarMarks({ marks, color = 'text' }: { marks: readonly CalendarMark[]; color?: keyof ThemeColors }) {
  const { colors } = useTheme();
  const width = marksWidth(marks.length);
  return (
    <Svg width={width} height={MARK_SIZE} viewBox={`0 0 ${width} ${MARK_SIZE}`}>
      <Path d={marksPath(marks)} fill={colors[color]} />
    </Svg>
  );
}
