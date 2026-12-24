import { Pressable, type PressableProps } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { Surface, type SurfaceProps } from './Surface';

export interface CardProps extends SurfaceProps {
  /** Com onPress o cartão inteiro vira um botão. */
  onPress?: PressableProps['onPress'];
}

export function Card({ onPress, accessibilityLabel, children, style, ...rest }: CardProps) {
  if (!onPress) {
    return (
      <Surface accessibilityLabel={accessibilityLabel} style={style} {...rest}>
        {children}
      </Surface>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={dimOnPress()}
    >
      <Surface style={style} {...rest}>
        {children}
      </Surface>
    </Pressable>
  );
}
