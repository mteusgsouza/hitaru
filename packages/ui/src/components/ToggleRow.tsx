import { Pressable, View } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { Icon } from './Icon';
import { Text } from './Text';

export interface ToggleRowProps {
  title: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing(3),
    minHeight: 52,
    paddingHorizontal: t.spacing(3.5),
    paddingVertical: t.spacing(2),
    borderRadius: t.radii.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  disabled: { opacity: 0.55 },
  body: { flex: 1 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: t.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: t.colors.accent, borderColor: t.colors.accent },
}));

/** Opção liga/desliga com título e descrição; a linha inteira é o alvo de toque. */
export function ToggleRow({ title, description, checked, onChange, disabled }: ToggleRowProps) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={title}
      accessibilityState={{ checked, disabled: !!disabled }}
      aria-checked={checked}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      style={dimOnPress([styles.row, disabled && styles.disabled])}
    >
      <View style={styles.body}>
        <Text variant="label">{title}</Text>
        {description ? (
          <Text variant="caption" color="textMuted">
            {description}
          </Text>
        ) : null}
      </View>
      <View style={[styles.box, checked && styles.checked]}>
        {checked ? <Icon name="check" size={16} color="onAccent" /> : null}
      </View>
    </Pressable>
  );
}
