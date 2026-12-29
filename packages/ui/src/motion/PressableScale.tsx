import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps, type PressableStateCallbackType, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { CSS_EASE_OUT, DURATIONS } from './motions';

export interface PressableScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  children: ReactNode;
  /** O lugar na tela (tamanho, `flex`, alinhamento): é a área de toque, que não encolhe. */
  style?: StyleProp<ViewStyle>;
  /**
   * A aparência (fundo, borda, espaços), que encolhe junto com o conteúdo.
   * `flexGrow: 1` só quando `style` define a largura do lugar: sem ela, no Android e no iOS a face estica até a altura da tela.
   */
  faceStyle?: StyleProp<ViewStyle>;
}

/**
 * Botão que responde assim que o dedo encosta. Só a face encolhe: se a área de toque encolhesse junto,
 * um clique na beirada escaparia dela na web e se perderia.
 */
export function PressableScale({ children, style, faceStyle, ...rest }: PressableScaleProps) {
  const reduced = useReducedMotion();
  return (
    <Pressable style={style} {...rest}>
      {({ pressed }) => (
        <Animated.View style={[styles.face, faceStyle, pressed && (reduced ? styles.dimmed : styles.pressed)]}>{children}</Animated.View>
      )}
    </Pressable>
  );
}

/** Para linhas e áreas largas, que só esmaecem: uma linha inteira encolhendo parece a tela se mexendo. */
export const dimOnPress =
  (style?: StyleProp<ViewStyle>) =>
  ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [style, pressed && styles.dimmed];

const styles = StyleSheet.create({
  face: {
    transform: [{ scale: 1 }],
    transitionProperty: ['transform', 'backgroundColor', 'borderColor'],
    transitionDuration: [DURATIONS.press, DURATIONS.state, DURATIONS.state],
    transitionTimingFunction: CSS_EASE_OUT,
  } as ViewStyle,
  pressed: { transform: [{ scale: 0.97 }] },
  dimmed: { opacity: 0.7 },
});
