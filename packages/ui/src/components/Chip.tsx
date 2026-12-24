import type { PressableProps } from 'react-native';
import { PressableScale } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { Text } from './Text';

export interface ChipProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  selected?: boolean;
}

const useStyles = makeStyles((t) => ({
  base: {
    minHeight: 36,
    paddingHorizontal: t.spacing(3.5),
    borderRadius: t.radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idle: { backgroundColor: t.colors.surface, borderColor: t.colors.border },
  selected: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
}));

/** Filtro selecionável (ex.: Kana / Kanji / Vocabulário na tela Explorar). */
export function Chip({ label, selected = false, ...rest }: ChipProps) {
  const styles = useStyles();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={4}
      faceStyle={[styles.base, selected ? styles.selected : styles.idle]}
      {...rest}
    >
      <Text variant="caption" color={selected ? 'onPrimary' : 'text'} weight="semibold">
        {label}
      </Text>
    </PressableScale>
  );
}
