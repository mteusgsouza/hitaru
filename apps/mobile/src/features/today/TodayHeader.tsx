import { Icon, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { formatDay, greeting, plural } from '@/shared/format';

export function TodayHeader({ now, streak }: { now: Date; streak: number }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View style={styles.titles}>
        <Text variant="caption" color="textMuted">
          {formatDay(now)}
        </Text>
        <Text variant="title" accessibilityRole="header">
          {greeting(now)}
        </Text>
      </View>
      <View style={styles.streak}>
        <Icon name="flame" size={16} color="accent" />
        <Text variant="label">{plural(streak, 'dia', 'dias')}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titles: { gap: t.spacing(0.5) },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing(1.5),
    paddingHorizontal: t.spacing(3),
    paddingVertical: t.spacing(2),
    borderRadius: t.radii.pill,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
}));
