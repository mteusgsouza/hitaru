import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { shimmerLoop } from './seaMotion';

interface SunGlintsProps {
  /** Quanto o sol já afundou. */
  depth: SharedValue<number>;
  horizon: number;
  radius: number;
  sunX: number;
}

/**
 * Reflexos do sol na água, cada vez menores. `appears` e `full` são a altura do sol (em `depth`) em que cada um
 * começa a surgir e fica inteiro: o sol desponta primeiro, depois vem o reflexo mais perto dele, e assim por diante.
 */
export const GLINTS = [
  { size: 1.25, opacity: 0.9, appears: 0.75, full: 0.45, shimmer: shimmerLoop(0) },
  { size: 0.8, opacity: 0.6, appears: 0.55, full: 0.3, shimmer: shimmerLoop(450) },
  { size: 0.4, opacity: 0.35, appears: 0.4, full: 0.15, shimmer: shimmerLoop(900) },
];
const THICKNESS = 5;
const SPACING = 17;

/** Surgem com o sol, tremulam enquanto ele está à vista e somem antes dele. */
export function SunGlints({ depth, horizon, radius, sunX }: SunGlintsProps) {
  // Um sol pequeno só comporta o primeiro.
  const glints = radius > 60 ? GLINTS : GLINTS.slice(0, 1);
  return (
    <View style={[styles.group, { left: sunX - radius, top: horizon + 22 - THICKNESS / 2, width: radius * 2 }]}>
      {glints.map((glint) => (
        <Glint key={glint.size} glint={glint} depth={depth} width={radius * glint.size + THICKNESS} />
      ))}
    </View>
  );
}

function Glint({ glint, depth, width }: { glint: (typeof GLINTS)[number]; depth: SharedValue<number>; width: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const { appears, full, opacity, shimmer } = glint;
  const glow = useAnimatedStyle(() => {
    const shown = interpolate(depth.value, [full, appears], [1, 0], Extrapolation.CLAMP);
    return { opacity: shown * opacity, transform: [{ scaleX: 0.4 + shown * 0.6 }] };
  });
  return (
    <Animated.View style={glow}>
      <Animated.View style={[styles.glint, { width, backgroundColor: colors.accent }, !reduced && shimmer]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  group: { position: 'absolute', alignItems: 'center', gap: SPACING - THICKNESS },
  glint: { height: THICKNESS, borderRadius: THICKNESS / 2 },
});
