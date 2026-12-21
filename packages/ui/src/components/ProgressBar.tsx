import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export interface ProgressBarProps {
  /** 0 a 1; valores fora do intervalo são limitados. */
  value: number;
  label: string;
  tone?: 'accent' | 'link' | 'success';
  /** Use dentro de uma superfície `inverse`. */
  onInverse?: boolean;
  height?: number;
}

export function ProgressBar({ value, label, tone = 'accent', onInverse, height = 6 }: ProgressBarProps) {
  const { colors } = useTheme();
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={{
        height,
        borderRadius: height / 2,
        overflow: 'hidden',
        backgroundColor: onInverse ? colors.inverseTrack : colors.surfaceMuted,
      }}
    >
      <View
        style={{
          width: `${percent}%`,
          height: '100%',
          backgroundColor: onInverse ? colors.inverseAccent : colors[tone],
        }}
      />
    </View>
  );
}
