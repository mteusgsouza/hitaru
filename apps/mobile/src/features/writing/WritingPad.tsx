import { BOX, type Point } from '@hitaru/handwriting';
import { HitaruLoader, Text, makeStyles } from '@hitaru/ui';
import { lazy, Suspense, useRef, useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { loadSkia } from './skiaRuntime';
import type { StrokeCanvasProps } from './StrokeCanvas';

/** O módulo do Skia só pode ser avaliado depois do CanvasKit, na web. */
const StrokeCanvas = lazy(async () => {
  await loadSkia();
  return { default: (await import('./StrokeCanvas')).StrokeCanvas };
});

interface WritingPadProps extends Omit<StrokeCanvasProps, 'size'> {
  label: string;
  disabled: boolean;
  onStroke: (points: Point[]) => void;
  /** Avisa quando o dedo encosta e solta (a tela trava a rolagem). */
  onDrawing: (drawing: boolean) => void;
}

/** Captura os traços do dedo ou do mouse e os devolve na escala do quadro. */
export function WritingPad({ label, disabled, onStroke, onDrawing, strokes, ...canvas }: WritingPadProps) {
  const styles = useStyles();
  const [size, setSize] = useState(0);
  const [current, setCurrent] = useState<Point[]>([]);
  const points = useRef<Point[]>([]);

  const track = ({ nativeEvent }: GestureResponderEvent) => {
    const scale = BOX / size;
    points.current = [...points.current, { x: nativeEvent.locationX * scale, y: nativeEvent.locationY * scale }];
    setCurrent(points.current);
  };
  const finish = () => {
    const stroke = points.current;
    points.current = [];
    setCurrent([]);
    onDrawing(false);
    if (stroke.length > 1) onStroke(stroke);
  };

  return (
    <View
      accessibilityLabel={label}
      style={styles.pad}
      onLayout={({ nativeEvent }) => setSize(nativeEvent.layout.width)}
      onStartShouldSetResponder={() => !disabled && size > 0}
      onMoveShouldSetResponder={() => false}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        onDrawing(true);
        points.current = [];
        track(event);
      }}
      onResponderMove={track}
      onResponderRelease={finish}
      onResponderTerminate={finish}
    >
      <View style={styles.canvas}>
        <Suspense fallback={<HitaruLoader size={48} />}>
          {size > 0 ? <StrokeCanvas size={size} strokes={current.length > 0 ? [...strokes, current] : strokes} {...canvas} /> : null}
        </Suspense>
      </View>
      <Text variant="caption" weight="semibold" color="textMuted" style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  pad: {
    width: '100%',
    maxWidth: 350,
    aspectRatio: 1,
    alignSelf: 'center',
    overflow: 'hidden',
    borderRadius: t.radii.xl,
    // Contorno em vez de borda: a borda deslocaria a origem dos toques.
    outlineWidth: 1,
    outlineStyle: 'solid',
    outlineColor: t.colors.border,
    backgroundColor: t.colors.surface,
    touchAction: 'none',
    userSelect: 'none',
  },
  canvas: { flex: 1, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  label: { position: 'absolute', left: t.spacing(3), top: t.spacing(3), pointerEvents: 'none' },
}));
