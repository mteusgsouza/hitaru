import type { ViewStyle } from 'react-native';
import { Easing, cubicBezier, type CSSAnimationKeyframes, type CSSAnimationProperties } from 'react-native-reanimated';

/** Quanto dura cada movimento da cena, em ms. É ambiente, não resposta a um toque: pode ser lento. */
export const SEA_MOTION = { sunrise: 3200, sink: 700, flood: 1100, clear: 400 } as const;

/** Quanto o sol afunda para sumir de vez, até no vão entre duas ondas. */
export const SUN_HIDDEN = 1.2;

export const SUNRISE = { duration: SEA_MOTION.sunrise, easing: Easing.out(Easing.sin) };
export const SINK = { duration: SEA_MOTION.sink, easing: Easing.out(Easing.cubic) };

type Loop = CSSAnimationProperties<ViewStyle>;

const CSS_SWAY = cubicBezier(0.45, 0, 0.55, 1);

/** Desliza exatamente um comprimento de onda e recomeça: a emenda não aparece. */
export function driftLoop(length: number, duration: number, towards: 'left' | 'right'): Loop {
  const away: CSSAnimationKeyframes<ViewStyle>[string] = { transform: [{ translateX: -length }] };
  const home: CSSAnimationKeyframes<ViewStyle>[string] = { transform: [{ translateX: 0 }] };
  return {
    animationName: towards === 'left' ? { from: home, to: away } : { from: away, to: home },
    animationDuration: duration,
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  };
}

/** O reflexo encurta e volta, cada um no seu tempo. */
export function shimmerLoop(delay: number): Loop {
  return {
    animationName: { from: { transform: [{ scaleX: 1 }] }, to: { transform: [{ scaleX: 0.82 }] } },
    animationDuration: 1900,
    animationDelay: delay,
    animationTimingFunction: CSS_SWAY,
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
  };
}

/** A água sobe de fora da tela até cobri-la. */
export const FLOOD_RISE: Loop = {
  animationName: { from: { transform: [{ translateY: '100%' }] }, to: { transform: [{ translateY: '0%' }] } },
  animationDuration: SEA_MOTION.flood,
  animationTimingFunction: cubicBezier(0.45, 0, 0.3, 1),
  animationFillMode: 'both',
};
