import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { TONES, type Tone } from '../theme/tones';
import { Text } from './Text';

export interface BadgeProps {
  label: string;
  tone?: Tone;
}

export function Badge({ label, tone = 'accent' }: BadgeProps) {
  const theme = useTheme();
  const { background, foreground } = TONES[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        backgroundColor: theme.colors[background],
        borderRadius: theme.radii.pill,
        paddingHorizontal: theme.spacing(2.5),
        paddingVertical: theme.spacing(1),
      }}
    >
      <Text variant="caption" weight="bold" color={foreground} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
