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

/** Medidas para um sol grande; abaixo de `FULL_SIZE` de raio, encolhem com ele. */
const FULL_SIZE = 80;
export function glintLayout(radius: number) {
  const scale = Math.min(1, radius / FULL_SIZE);
  return { top: 22 * scale, spacing: 17 * scale, thickness: 5 * scale };
}

/** Surgem com o sol, tremulam enquanto ele está à vista e somem antes dele. */
export function SunGlints({ depth, horizon, radius, sunX }: SunGlintsProps) {
  const { top, spacing, thickness } = glintLayout(radius);
  return (
    <View style={[styles.group, { left: sunX - radius, top: horizon + top - thickness / 2, width: radius * 2, gap: spacing - thickness }]}>
      {GLINTS.map((glint) => (
        <Glint key={glint.size} glint={glint} depth={depth} width={radius * glint.size + thickness} thickness={thickness} />
      ))}
    </View>
  );
}

interface GlintProps {
  glint: (typeof GLINTS)[number];
  depth: SharedValue<number>;
  width: number;
  thickness: number;
}

function Glint({ glint, depth, width, thickness }: GlintProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const { appears, full, opacity, shimmer } = glint;
  const glow = useAnimatedStyle(() => {
    const shown = interpolate(depth.value, [full, appears], [1, 0], Extrapolation.CLAMP);
    return { opacity: shown * opacity, transform: [{ scaleX: 0.4 + shown * 0.6 }] };
  });
  return (
    <Animated.View style={glow}>
      <Animated.View style={[{ width, height: thickness, borderRadius: thickness / 2, backgroundColor: colors.accent }, !reduced && shimmer]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  group: { position: 'absolute', alignItems: 'center' },
});
