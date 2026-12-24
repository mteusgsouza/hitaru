import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';
import { seaWave } from './seaWave';

export interface SeaSceneProps {
  width: number;
  height: number;
  /** Altura da linha do mar. */
  horizon: number;
  /** Raio e centro do sol. */
  radius: number;
  sunX: number;
  /** Quanto o sol já afundou: 0 = metade à vista, 1 = coberto. Muda com animação. */
  sunk?: number;
}

const SINK_MS = 700;

/** O sol do logo mergulhando no mar. Só decoração. */
export function SeaScene({ width, height, horizon, radius, sunX, sunk = 0 }: SeaSceneProps) {
  const { colors } = useTheme();
  const depth = useSharedValue(sunk);
  useEffect(() => {
    depth.value = withTiming(sunk, { duration: SINK_MS, easing: Easing.out(Easing.cubic) });
  }, [depth, sunk]);
  const sunStyle = useAnimatedStyle(() => ({ transform: [{ translateY: depth.value * radius }] }));
  const glints = GLINTS.filter((_, i) => i === 0 || radius > 60);

  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none"
      style={[styles.scene, { width, height, backgroundColor: colors.sky }]}>
      <Animated.View style={[styles.layer, { left: sunX - radius, top: horizon - radius, width: radius * 2, height: radius * 2,
        borderRadius: radius, backgroundColor: colors.accent }, sunStyle]} />
      <View style={styles.layer}>
        <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <Path d={seaWave(width, height, { y: horizon, height: 9, length: 130 })} fill={colors.sea} />
          <Path d={seaWave(width, height, { y: horizon * 1.16 + 18, height: 10, length: 170, shift: -60 })} fill={colors.seaDeep} opacity={0.55} />
          {glints.map(({ size, opacity }, i) => (
            <Path key={size} d={`M${sunX - (radius * size) / 2} ${horizon + 22 + i * 17}h${radius * size}`} stroke={colors.accent}
              strokeWidth={5} strokeLinecap="round" opacity={opacity} />
          ))}
        </Svg>
      </View>
    </View>
  );
}

/** Reflexos do sol na água, cada vez menores. */
const GLINTS = [
  { size: 1.25, opacity: 0.9 },
  { size: 0.8, opacity: 0.6 },
  { size: 0.4, opacity: 0.35 },
];

const styles = StyleSheet.create({
  scene: { position: 'absolute', top: 0, left: 0, overflow: 'hidden' },
  layer: { position: 'absolute', top: 0, left: 0 },
});
