import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { DURATIONS, EASE_OUT } from '../motion/motions';
import { useTheme } from '../theme/ThemeProvider';

export interface ProgressBarProps {
  /** 0 a 1; valores fora do intervalo são limitados. */
  value: number;
  /** De onde a barra parte ao aparecer. Sem ele, ela já aparece no valor e só anima as mudanças. */
  from?: number;
  label: string;
  tone?: 'accent' | 'link' | 'success';
  /** Use dentro de uma superfície `inverse`. */
  onInverse?: boolean;
  height?: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function ProgressBar({ value, from = value, label, tone = 'accent', onInverse, height = 6 }: ProgressBarProps) {
  const { colors } = useTheme();
  const target = clamp(value);
  const shown = useSharedValue(clamp(from));
  useEffect(() => {
    shown.set(withTiming(target, { duration: DURATIONS.progress, easing: EASE_OUT }));
  }, [shown, target]);
  // A faixa cheia desliza para dentro do trilho: mudar a largura refaria o layout a cada quadro.
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: `${(shown.get() - 1) * 100}%` }] }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
      style={{
        height,
        borderRadius: height / 2,
        overflow: 'hidden',
        backgroundColor: onInverse ? colors.inverseTrack : colors.surfaceMuted,
      }}
    >
      <Animated.View style={[styles.fill, { backgroundColor: onInverse ? colors.inverseAccent : colors[tone] }, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { height: '100%' } });
