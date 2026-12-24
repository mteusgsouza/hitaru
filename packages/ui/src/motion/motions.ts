import type { ViewStyle } from 'react-native';
import { Easing, cubicBezier, type CSSAnimationKeyframes, type CSSAnimationProperties } from 'react-native-reanimated';

/** Quanto dura cada movimento, em ms: quanto mais repetida a ação, mais curto. */
export const DURATIONS = { press: 120, state: 160, enter: 200, page: 220, celebrate: 300, progress: 400 } as const;

/** Começa rápido e assenta devagar: a resposta aparece já no primeiro quadro. */
const OUT = [0.23, 1, 0.32, 1] as const;
/** Para o que já está na tela e muda de lugar. */
const IN_OUT = [0.77, 0, 0.175, 1] as const;

/** Curvas dos estilos (`transition*`, `animation*`). */
export const CSS_EASE_OUT = cubicBezier(...OUT);
export const CSS_EASE_IN_OUT = cubicBezier(...IN_OUT);
/** A mesma curva para `withTiming`. */
export const EASE_OUT = Easing.bezier(...OUT);

/**
 * Como algo entra na tela:
 * - `fade`: no lugar, sem deslocar (respostas, painéis);
 * - `rise`: sobe um pouco (avisos e correções);
 * - `pop`: cresce no lugar (peças pequenas);
 * - `celebrate`: o mesmo, mais demorado, para momentos raros;
 * - `forward` / `back`: um passo adiante ou de volta;
 * - `sheet`: uma tarefa à parte, vinda de baixo;
 * - `dive`: a entrada num modo de foco total.
 */
export type Motion = 'fade' | 'rise' | 'pop' | 'celebrate' | 'forward' | 'back' | 'sheet' | 'dive';

interface MotionSpec {
  keyframes: CSSAnimationKeyframes<ViewStyle>;
  duration: number;
}

const FADE: CSSAnimationKeyframes<ViewStyle> = { from: { opacity: 0 }, to: { opacity: 1 } };
const slideX = (x: number): CSSAnimationKeyframes<ViewStyle> => ({
  from: { opacity: 0, transform: [{ translateX: x }] },
  to: { opacity: 1, transform: [{ translateX: 0 }] },
});
const slideY = (y: number): CSSAnimationKeyframes<ViewStyle> => ({
  from: { opacity: 0, transform: [{ translateY: y }] },
  to: { opacity: 1, transform: [{ translateY: 0 }] },
});
const grow = (scale: number): CSSAnimationKeyframes<ViewStyle> => ({
  from: { opacity: 0, transform: [{ scale }] },
  to: { opacity: 1, transform: [{ scale: 1 }] },
});

const SPECS: Record<Motion, MotionSpec> = {
  fade: { keyframes: FADE, duration: DURATIONS.state },
  rise: { keyframes: slideY(8), duration: DURATIONS.enter },
  pop: { keyframes: grow(0.95), duration: DURATIONS.press },
  celebrate: { keyframes: grow(0.9), duration: DURATIONS.celebrate },
  forward: { keyframes: slideX(24), duration: DURATIONS.page },
  back: { keyframes: slideX(-24), duration: DURATIONS.page },
  sheet: { keyframes: slideY(32), duration: DURATIONS.page },
  dive: { keyframes: grow(0.97), duration: DURATIONS.page },
};

/** Estilo que toca o movimento uma vez, ao montar. Com movimento reduzido no sistema, só a opacidade muda. */
export function motionStyle(motion: Motion, reduced: boolean, delay = 0): CSSAnimationProperties<ViewStyle> {
  const { keyframes, duration } = SPECS[motion];
  return {
    animationName: reduced ? FADE : keyframes,
    animationDuration: duration,
    animationDelay: delay,
    animationTimingFunction: CSS_EASE_OUT,
    // Durante a espera o elemento já fica no estado inicial (invisível).
    animationFillMode: 'backwards',
  };
}
