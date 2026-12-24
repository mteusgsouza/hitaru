import { StyleSheet } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';
import { driftLoop } from './seaMotion';
import { seaWave } from './seaWave';

export interface SeaProps {
  width: number;
  height: number;
  /** Altura da linha do mar. */
  horizon: number;
}

const SURFACE = { height: 9, length: 130 };
const DEEP = { height: 10, length: 170, shift: -60 };
const SURFACE_DRIFT = driftLoop(SURFACE.length, 9000, 'left');
const DEEP_DRIFT = driftLoop(DEEP.length, 15000, 'right');

/** As duas camadas de água, correndo em sentidos opostos. Com movimento reduzido no sistema, ficam paradas. */
export function Sea({ width, height, horizon }: SeaProps) {
  const { colors } = useTheme();
  return (
    <>
      <Layer width={width} height={height} wave={{ ...SURFACE, y: horizon }} drift={SURFACE_DRIFT} color={colors.sea} />
      <Layer width={width} height={height} wave={{ ...DEEP, y: horizon * 1.16 + 18 }} drift={DEEP_DRIFT} color={colors.seaDeep} opacity={0.55} />
    </>
  );
}

interface LayerProps {
  width: number;
  height: number;
  wave: Parameters<typeof seaWave>[2];
  drift: ReturnType<typeof driftLoop>;
  color: string;
  opacity?: number;
}

/** Uma onda com um comprimento a mais do que a tela: é o que sobra para ela correr. */
function Layer({ width, height, wave, drift, color, opacity }: LayerProps) {
  const reduced = useReducedMotion();
  const span = width + wave.length;
  return (
    <Animated.View style={[styles.layer, !reduced && drift]}>
      <Svg width={span} height={height} viewBox={`0 0 ${span} ${height}`}>
        <Path d={seaWave(span, height, wave)} fill={color} opacity={opacity} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ layer: { position: 'absolute', top: 0, left: 0 } });
