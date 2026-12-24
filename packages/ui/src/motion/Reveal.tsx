import type { ViewProps } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { motionStyle, type Motion } from './motions';

export interface RevealProps extends ViewProps {
  /** null = aparece sem animação. */
  motion?: Motion | null;
  /** Espera antes de aparecer, em ms. */
  delay?: number;
}

/** Uma `View` que entra na tela com um movimento do design system. */
export function Reveal({ motion = 'fade', delay, style, ...rest }: RevealProps) {
  const reduced = useReducedMotion();
  return <Animated.View style={[style, motion && motionStyle(motion, reduced, delay)]} {...rest} />;
}
