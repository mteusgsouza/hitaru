import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { Surface, type SurfaceProps } from './Surface';

export interface CardProps extends SurfaceProps {
  /** Com onPress o cartão inteiro vira um botão. */
  onPress?: PressableProps['onPress'];
  /** Ocupa a altura toda do lugar: cards lado a lado ficam iguais mesmo com textos de tamanhos diferentes. */
  fill?: boolean;
}

export function Card({ onPress, accessibilityLabel, children, style, fill = false, ...rest }: CardProps) {
  const surface = [style, fill && styles.fill];
  if (!onPress) {
    return (
      <Surface accessibilityLabel={accessibilityLabel} style={surface} {...rest}>
        {children}
      </Surface>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={dimOnPress(fill && styles.fill)}
    >
      <Surface style={surface} {...rest}>
        {children}
      </Surface>
    </Pressable>
  );
}

const styles = StyleSheet.create({ fill: { flexGrow: 1 } });
