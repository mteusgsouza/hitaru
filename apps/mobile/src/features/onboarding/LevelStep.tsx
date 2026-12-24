import type { DeclaredLevel } from '@hitaru/core';
import { Text, dimOnPress, makeStyles } from '@hitaru/ui';
import { Pressable, View } from 'react-native';
import { DECLARED_LEVELS } from '@/shared/profileLabels';

interface LevelStepProps {
  value: DeclaredLevel | null;
  onChange: (level: DeclaredLevel) => void;
}

export function LevelStep({ value, onChange }: LevelStepProps) {
  const styles = useStyles();
  return (
    <>
      <View style={styles.intro}>
        <Text variant="title" accessibilityRole="header">
          Quanto japonês você já sabe?
        </Text>
        <Text color="textMuted">Define a dificuldade dos seus desafios da semana. Dá para mudar depois.</Text>
      </View>
      <View style={styles.list}>
        {DECLARED_LEVELS.map((level) => {
          const selected = level.value === value;
          return (
            <Pressable key={level.value} accessibilityRole="button" accessibilityState={{ selected }}
              onPress={() => onChange(level.value)} style={dimOnPress([styles.option, selected && styles.selected])}>
              <Text variant="glyph" color={selected ? 'accent' : 'textMuted'} style={styles.mark}>
                {level.mark}
              </Text>
              <View style={styles.texts}>
                <Text variant="label">{level.title}</Text>
                <Text variant="caption" color="textMuted">
                  {level.description}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

const useStyles = makeStyles((t) => ({
  intro: { gap: t.spacing(1.5) },
  list: { gap: t.spacing(2) },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing(3.5),
    minHeight: 60,
    paddingHorizontal: t.spacing(4),
    borderRadius: t.radii.lg,
    borderWidth: 2,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  selected: { borderColor: t.colors.accent },
  mark: { width: 44 },
  texts: { flex: 1, gap: t.spacing(0.5) },
}));
