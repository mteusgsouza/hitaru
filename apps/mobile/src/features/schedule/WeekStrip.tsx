import { occursOn, type TrainingPlan } from '@hitaru/core';
import { Text, makeStyles } from '@hitaru/ui';
import { Pressable, View } from 'react-native';
import { WEEKDAY_SHORT } from '@/shared/labels';

interface WeekStripProps {
  week: Date[];
  selected: Date;
  plans: TrainingPlan[];
  onSelect: (day: Date) => void;
}

export function WeekStrip({ week, selected, plans, onSelect }: WeekStripProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {week.map((day) => {
        const on = day.toDateString() === selected.toDateString();
        const color = on ? 'onPrimary' : 'text';
        const planned = plans.some((p) => occursOn(p, day));
        return (
          <Pressable
            key={day.getTime()}
            accessibilityRole="button"
            accessibilityLabel={`${WEEKDAY_SHORT[day.getDay()]} ${day.getDate()}`}
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(day)}
            style={[styles.day, on && styles.selected]}
          >
            <Text variant="caption" weight="semibold" color={color}>
              {WEEKDAY_SHORT[day.getDay()]}
            </Text>
            <Text variant="heading" color={color}>
              {day.getDate()}
            </Text>
            <View style={[styles.dot, planned && (on ? styles.dotOn : styles.dotOff)]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', gap: t.spacing(1.5) },
  day: {
    flex: 1,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing(1),
    borderRadius: t.radii.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  selected: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
  dot: { width: 5, height: 5, borderRadius: 3 },
  dotOff: { backgroundColor: t.colors.accent },
  dotOn: { backgroundColor: t.colors.inverseAccent },
}));
