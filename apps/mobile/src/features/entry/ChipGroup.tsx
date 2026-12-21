import { Chip, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';

interface ChipGroupProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
}

/** Escolha única apresentada como fileira de chips. */
export function ChipGroup<T extends string>({ label, options, value, onChange }: ChipGroupProps<T>) {
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <Text variant="caption" weight="semibold" color="textMuted">
        {label}
      </Text>
      <View style={styles.chips}>
        {options.map((option) => (
          <Chip key={option.value} label={option.label} selected={option.value === value}
            onPress={() => onChange(option.value)} />
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  group: { gap: t.spacing(1.5) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
