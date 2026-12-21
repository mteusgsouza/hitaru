import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';
import { brandColors } from '../theme/brand';
import { useTheme } from '../theme/ThemeProvider';
import { Wave, WAVE_BOTTOM, WAVE_TOP } from './waves';

export interface HitaruLoaderProps {
  size?: number;
  label?: string;
}

const DIP_MS = 1400;

/** Sol mergulhando na água e voltando, em loop. */
export function HitaruLoader({ size = 96, label = 'Carregando' }: HitaruLoaderProps) {
  const colors = brandColors[useTheme().dark ? 'night' : 'main'];
  const dip = useSharedValue(0);

  useEffect(() => {
    dip.value = withRepeat(withTiming(1, { duration: DIP_MS, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [dip]);

  const sunSize = size * (52 / 96);
  const sunStyle = useAnimatedStyle(() => ({ transform: [{ translateY: dip.value * sunSize * 0.6 }] }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{ width: size, height: size, borderRadius: size / 4, overflow: 'hidden', backgroundColor: colors.background }}
    >
      <Animated.View
        style={[
          { position: 'absolute', top: size * (16 / 96), left: (size - sunSize) / 2 },
          { width: sunSize, height: sunSize, borderRadius: sunSize / 2, backgroundColor: colors.sun },
          sunStyle,
        ]}
      />
      {/* A água precisa ser posicionada: na web, o sol (absoluto) pintaria por cima dela. */}
      <View style={{ position: 'absolute', top: 0, left: 0 }}>
        <Svg width={size} height={size} viewBox="0 0 96 96">
          <Rect y={52} width={96} height={44} fill={colors.water} />
          <Wave d={WAVE_TOP} color={colors.waves} />
          <Wave d={WAVE_BOTTOM} color={colors.waves} />
        </Svg>
      </View>
    </View>
  );
}
