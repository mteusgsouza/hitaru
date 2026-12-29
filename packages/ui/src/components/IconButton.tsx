import type { PressableProps } from 'react-native';
import { PressableScale } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import type { ThemeColors } from '../theme/types';
import { Icon } from './Icon';
import type { IconName } from './icons';

export interface IconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  icon: IconName;
  /** Obrigatório: é o único texto que o leitor de tela terá. */
  label: string;
  color?: keyof ThemeColors;
}

const useStyles = makeStyles((t) => ({
  area: { width: t.hitSlop, height: t.hitSlop },
  face: {
    flexGrow: 1,
    borderRadius: t.radii.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export function IconButton({ icon, label, color, ...rest }: IconButtonProps) {
  const styles = useStyles();
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={label} style={styles.area} faceStyle={styles.face} {...rest}>
      <Icon name={icon} size={20} color={color} />
    </PressableScale>
  );
}
