import type { GoalChoice } from '@hitaru/core';
import { Chip, PressableScale, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { DAILY_MINUTES, GOAL_CHOICES } from '@/shared/profileLabels';

interface GoalsStepProps {
  choices: GoalChoice[];
  onToggle: (choice: GoalChoice) => void;
  dailyMinutes: number | null;
  onMinutes: (minutes: number | null) => void;
}

export function GoalsStep({ choices, onToggle, dailyMinutes, onMinutes }: GoalsStepProps) {
  const styles = useStyles();
  return (
    <>
      <View style={styles.group}>
        <Text variant="title" accessibilityRole="header">
          Qual é o seu objetivo?
        </Text>
        <Text color="textMuted">Pode escolher mais de um. Eles aparecem no seu perfil.</Text>
      </View>
      <View style={styles.grid}>
        {GOAL_CHOICES.map((goal) => {
          const selected = choices.includes(goal.value);
          return (
            <PressableScale key={goal.value} accessibilityRole="button" accessibilityState={{ selected }}
              onPress={() => onToggle(goal.value)} style={styles.cell} faceStyle={[styles.tile, selected && styles.selected]}>
              <Text variant="glyph" color={selected ? 'onAccentSoft' : 'accent'}>
                {goal.glyph}
              </Text>
              <Text variant="label" color={selected ? 'onAccentSoft' : 'text'}>
                {goal.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
      <View style={styles.group}>
        <Text variant="label">Meta diária de imersão</Text>
        <Text variant="caption" color="textMuted">
          Imersão é ver, ouvir ou ler algo em japonês: anime, série, mangá, podcast, livro.
        </Text>
        <View style={styles.minutes}>
          {DAILY_MINUTES.map((minutes) => (
            <Chip key={minutes} label={`${minutes} min`} selected={dailyMinutes === minutes}
              onPress={() => onMinutes(dailyMinutes === minutes ? null : minutes)} />
          ))}
        </View>
        <Text variant="caption" color="textMuted">
          Vira sua meta semanal (7 dias), que você ajusta no Diário.
        </Text>
      </View>
    </>
  );
}

const useStyles = makeStyles((t) => ({
  group: { gap: t.spacing(1.5) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
  cell: { flexBasis: '47%', flexGrow: 1 },
  tile: {
    // Lado a lado, os dois ficam da altura do maior.
    flexGrow: 1,
    minHeight: 76,
    justifyContent: 'center',
    gap: t.spacing(1),
    paddingHorizontal: t.spacing(3),
    paddingVertical: t.spacing(2),
    borderRadius: t.radii.lg,
    borderWidth: 2,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  selected: { borderColor: t.colors.accent, backgroundColor: t.colors.accentSoft },
  minutes: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
