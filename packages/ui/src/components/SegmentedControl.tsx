import { Pressable, View } from 'react-native';
import { makeStyles } from '../theme/makeStyles';
import { Text } from './Text';

export interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

const useStyles = makeStyles((t) => ({
  track: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    padding: 3,
    borderRadius: t.radii.sm,
    backgroundColor: t.colors.surfaceMuted,
    alignSelf: 'flex-start',
  },
  item: { minHeight: 32, paddingHorizontal: t.spacing(2.5), borderRadius: 8, justifyContent: 'center' },
  selected: { backgroundColor: t.colors.surface },
}));

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const styles = useStyles();
  return (
    <View style={styles.track}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            hitSlop={6}
            onPress={() => onChange(option.value)}
            style={[styles.item, selected && styles.selected]}
          >
            <Text variant="caption" weight={selected ? 'bold' : 'medium'}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
