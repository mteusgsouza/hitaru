import { useState } from 'react';
import { Pressable, View, type LayoutRectangle, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { CSS_EASE_IN_OUT, DURATIONS } from '../motion/motions';
import { dimOnPress } from '../motion/PressableScale';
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
  // Posicionado para ficar por cima da marca, que na web pintaria sobre o texto.
  item: { zIndex: 1, minHeight: 32, paddingHorizontal: t.spacing(2.5), borderRadius: 8, justifyContent: 'center' },
  selected: { backgroundColor: t.colors.surface },
  marker: { position: 'absolute', top: 0, left: 0, borderRadius: 8, backgroundColor: t.colors.surface },
}));

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const styles = useStyles();
  const [places, setPlaces] = useState<Partial<Record<T, LayoutRectangle>>>({});
  const place = places[value];
  // Na web, uma tela coberta mede zero: guardar isso faria a marca crescer do canto a cada volta.
  const measure = (option: T, layout: LayoutRectangle) => {
    if (layout.width > 0) setPlaces((all) => ({ ...all, [option]: layout }));
  };
  return (
    <View style={styles.track}>
      {place ? <Marker place={place} style={styles.marker} /> : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            hitSlop={6}
            onPress={() => onChange(option.value)}
            onLayout={({ nativeEvent: { layout } }) => measure(option.value, layout)}
            // Até a opção ser medida, o fundo é dela; depois, da marca que desliza.
            style={dimOnPress([styles.item, selected && !place && styles.selected])}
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

/** O fundo da opção escolhida: um só, que desliza de uma para a outra. */
function Marker({ place, style }: { place: LayoutRectangle; style: ViewStyle }) {
  const reduced = useReducedMotion();
  const { x, y, width, height } = place;
  return (
    <Animated.View
      testID="segment-marker"
      pointerEvents="none"
      style={[style, { width, height, transform: [{ translateX: x }, { translateY: y }] }, !reduced && SLIDE]}
    />
  );
}

const SLIDE = {
  transitionProperty: ['transform', 'width', 'height'],
  transitionDuration: DURATIONS.enter,
  transitionTimingFunction: CSS_EASE_IN_OUT,
} as ViewStyle;
