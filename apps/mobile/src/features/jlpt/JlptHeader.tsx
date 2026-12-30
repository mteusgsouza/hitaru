import { JLPT_LEVELS, type JlptDashboard, type JlptLevel } from '@hitaru/core';
import { PressableScale, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { SectionHeader } from '@/components/Headers';
import { openScreen } from '@/navigation/openScreen';
import { plural } from '@/shared/format';
import { formatNumericDay } from '@/shared/reportText';

export function JlptHeader({ view }: { view: JlptDashboard }) {
  const { exam } = view;
  return (
    <View>
      <Text variant="caption" color="textMuted">
        {exam ? `Sua prova: ${formatNumericDay(exam.date)} · ${countdown(exam.daysLeft)}` : `Sem data de prova para o ${view.level}`}
      </Text>
      <SectionHeader title="JLPT" actionLabel={exam ? 'Alterar data' : 'Definir data'} onAction={() => openScreen('/goals')} />
    </View>
  );
}

const countdown = (days: number) =>
  days === 0 ? 'é hoje!' : `${days === 1 ? 'falta' : 'faltam'} ${plural(days, 'dia', 'dias')}`;

export function LevelPicker({ value, onChange }: { value: JlptLevel; onChange: (level: JlptLevel) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {JLPT_LEVELS.map((level) => {
        const selected = level === value;
        return (
          <PressableScale
            key={level}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(level)}
            style={styles.cell}
            faceStyle={[styles.level, selected && styles.selected]}
          >
            <Text weight="bold" color={selected ? 'onPrimary' : 'text'}>
              {level}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', gap: t.spacing(1.5) },
  cell: { flex: 1 },
  level: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radii.sm,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  selected: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
}));
