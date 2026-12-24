import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { Sea, type SeaProps } from './Sea';
import { SINK, SUNRISE, SUN_HIDDEN } from './seaMotion';
import { SunGlints } from './SunGlints';

export interface SeaSceneProps extends SeaProps {
  /** Raio e centro do sol. */
  radius: number;
  sunX: number;
  /** Quanto o sol já afundou: 0 = metade à vista, `SUN_HIDDEN` = sumiu. Muda com animação. */
  sunk?: number;
  /** A cena começa sem o sol, que nasce devagar até o seu lugar. */
  sunrise?: boolean;
}

/** O sol do logo mergulhando no mar, com as ondas em movimento. Só decoração. */
export function SeaScene({ width, height, horizon, radius, sunX, sunk = 0, sunrise = false }: SeaSceneProps) {
  const { colors } = useTheme();
  const depth = useSunDepth(sunk, sunrise);
  const sunStyle = useAnimatedStyle(() => ({ transform: [{ translateY: depth.value * radius }] }));

  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none"
      style={[styles.scene, { width, height, backgroundColor: colors.sky }]}>
      <Animated.View style={[styles.sun, { left: sunX - radius, top: horizon - radius, width: radius * 2, height: radius * 2,
        borderRadius: radius, backgroundColor: colors.accent }, sunStyle]} />
      <Sea width={width} height={height} horizon={horizon} />
      <SunGlints depth={depth} horizon={horizon} radius={radius} sunX={sunX} />
    </View>
  );
}

function useSunDepth(sunk: number, sunrise: boolean) {
  const reduced = useReducedMotion();
  const depth = useSharedValue(sunrise && !reduced ? SUN_HIDDEN : sunk);
  useEffect(() => {
    // Quem vai embora antes de o sol nascer o vê afundar no tempo normal.
    depth.value = withTiming(sunk, sunrise && sunk < SUN_HIDDEN ? SUNRISE : SINK);
  }, [depth, sunk, sunrise]);
  return depth;
}

const styles = StyleSheet.create({
  scene: { position: 'absolute', top: 0, left: 0, overflow: 'hidden' },
  sun: { position: 'absolute' },
});
