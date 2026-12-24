import { View } from 'react-native';
import { PressableScale } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/types';
import { Text } from './Text';

export type RatingValue = 'again' | 'hard' | 'good' | 'easy';

export interface RatingBarProps {
  /** Intervalo previsto de cada botão, já formatado ("10 min", "4 dias"). */
  intervals: Record<RatingValue, string>;
  onRate: (rating: RatingValue) => void;
  disabled?: boolean;
}

interface RatingLook {
  value: RatingValue;
  label: string;
  background: keyof ThemeColors;
  border: keyof ThemeColors;
  foreground: keyof ThemeColors;
}

const RATING_LOOKS: RatingLook[] = [
  { value: 'again', label: 'Errei', background: 'accentSoft', border: 'accentSoft', foreground: 'onAccentSoft' },
  { value: 'hard', label: 'Difícil', background: 'surface', border: 'border', foreground: 'text' },
  { value: 'good', label: 'Acertei', background: 'link', border: 'link', foreground: 'onLink' },
  { value: 'easy', label: 'Fácil', background: 'surface', border: 'borderStrong', foreground: 'link' },
];

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', gap: t.spacing(2) },
  area: { flex: 1 },
  face: {
    height: 52,
    borderRadius: t.radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
}));

/** Os quatro botões de resposta do flashcard. */
export function RatingBar({ intervals, onRate, disabled }: RatingBarProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {RATING_LOOKS.map((look) => (
        <RatingButton key={look.value} look={look} interval={intervals[look.value]} disabled={disabled}
          onPress={() => onRate(look.value)} />
      ))}
    </View>
  );
}

interface RatingButtonProps {
  look: RatingLook;
  interval: string;
  disabled?: boolean;
  onPress: () => void;
}

function RatingButton({ look, interval, disabled, onPress }: RatingButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${look.label}, ${interval}`}
      disabled={disabled}
      onPress={onPress}
      style={styles.area}
      faceStyle={[styles.face, { backgroundColor: colors[look.background], borderColor: colors[look.border] }]}
    >
      <Text variant="label" weight="bold" color={look.foreground}>
        {look.label}
      </Text>
      <Text variant="caption" color={look.foreground}>
        {interval}
      </Text>
    </PressableScale>
  );
}
