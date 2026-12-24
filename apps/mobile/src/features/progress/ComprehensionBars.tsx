import type { BucketUnit, Comprehension, ComprehensionCount } from '@hitaru/core';
import { Text, makeStyles, useTheme, type ThemeColors } from '@hitaru/ui';
import { View } from 'react-native';
import { COMPREHENSION_OPTIONS } from '@/shared/immersionLabels';
import { bucketLabel } from '@/shared/reportText';

const COLORS: Record<Comprehension, { background: keyof ThemeColors; foreground: keyof ThemeColors }> = {
  most: { background: 'link', foreground: 'onLink' },
  some: { background: 'chartBar', foreground: 'text' },
  little: { background: 'primarySoft', foreground: 'text' },
};

/** Uma barra por trecho, dividida entre os níveis de compreensão, com a contagem por escrito. */
export function ComprehensionBars({ counts, unit }: { counts: ComprehensionCount[]; unit: BucketUnit }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <>
      {counts.map((count) => (
        <View key={count.start.getTime()} accessible accessibilityLabel={describe(count, unit)} style={styles.row}>
          <Text variant="caption" color="textMuted" numberOfLines={1} style={styles.label}>
            {bucketLabel(unit, count)}
          </Text>
          {COMPREHENSION_OPTIONS.filter((o) => count[o.value] > 0).map(({ value }) => (
            <View key={value} style={[styles.part, { flex: count[value], backgroundColor: colors[COLORS[value].background] }]}>
              <Text variant="caption" weight="semibold" color={COLORS[value].foreground}>
                {count[value]}
              </Text>
            </View>
          ))}
        </View>
      ))}
      <View style={styles.legend}>
        {COMPREHENSION_OPTIONS.map(({ value, label }) => (
          <View key={value} style={styles.item}>
            <View style={[styles.swatch, { backgroundColor: colors[COLORS[value].background] }]} />
            <Text variant="caption" color="textMuted">
              {label}
            </Text>
          </View>
        ))}
      </View>
    </>
  );
}

const describe = (count: ComprehensionCount, unit: BucketUnit) =>
  `${bucketLabel(unit, count)}: ${COMPREHENSION_OPTIONS.map((o) => `${o.label.toLowerCase()} ${count[o.value]}`).join(', ')}`;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  label: { width: 68 },
  part: { height: 18, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: t.spacing(3), rowGap: t.spacing(1) },
  item: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(1.5) },
  swatch: { width: 12, height: 12, borderRadius: 4 },
}));
