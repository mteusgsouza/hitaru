import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { TONES, type Tone } from '../theme/tones';
import { Text } from './Text';

export interface KanjiTileProps {
  glyph: string;
  size?: number;
  tone?: Tone;
}

/** Ladrilho com um caractere japonês, usado como ícone de deck, tema ou objetivo. */
export function KanjiTile({ glyph, size = 40, tone = 'neutral' }: KanjiTileProps) {
  const theme = useTheme();
  const { background, foreground } = TONES[tone];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: theme.radii.sm,
        backgroundColor: theme.colors[background],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text variant="glyph" color={foreground} style={{ fontSize: size / 2, lineHeight: size * 0.7 }}>
        {glyph}
      </Text>
    </View>
  );
}
