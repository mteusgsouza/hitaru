import { StyleSheet, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { CSS_EASE_OUT } from '../motion/motions';
import { Sea } from './Sea';
import { FLOOD_RISE, SEA_MOTION } from './seaMotion';

export interface SeaFloodProps {
  width: number;
  height: number;
  /** A água já cobriu tudo: agora se desfaz e mostra o que há embaixo. */
  clearing?: boolean;
}

/** Quanto a crista passa do topo, para a água cobrir a tela inteira. */
const CREST = 24;

/** O mar sobe por cima da tela, em `SEA_MOTION.flood` ms. Enquanto sobe, segura os toques. */
export function SeaFlood({ width, height, clearing = false }: SeaFloodProps) {
  const depth = height + CREST;
  return (
    <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      pointerEvents={clearing ? 'none' : 'auto'} style={[styles.cover, clearing && styles.cleared]}>
      <Animated.View style={[styles.water, { width, height: depth }, FLOOD_RISE]}>
        <Sea width={width} height={depth} horizon={CREST / 2} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    opacity: 1,
    transitionProperty: 'opacity',
    transitionDuration: SEA_MOTION.clear,
    transitionTimingFunction: CSS_EASE_OUT,
  } as ViewStyle,
  cleared: { opacity: 0 },
  water: { position: 'absolute', left: 0, top: -CREST },
});
