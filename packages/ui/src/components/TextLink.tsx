import { Pressable } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import type { ThemeColors } from '../theme/types';
import { Text } from './Text';

export interface TextLinkProps {
  title: string;
  onPress: () => void;
  color?: keyof ThemeColors;
  disabled?: boolean;
}

const useStyles = makeStyles((t) => ({
  base: { minHeight: t.hitSlop, justifyContent: 'center', alignSelf: 'flex-start' },
  inactive: { opacity: 0.5 },
}));

/** Um caminho alternativo, sem o peso de um botão. */
export function TextLink({ title, onPress, color = 'link', disabled = false }: TextLinkProps) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="link" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={dimOnPress([styles.base, disabled && styles.inactive])}>
      <Text variant="label" color={color}>
        {title}
      </Text>
    </Pressable>
  );
}
