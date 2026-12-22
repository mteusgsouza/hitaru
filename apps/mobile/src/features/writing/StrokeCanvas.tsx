import { BOX, type Point } from '@hitaru/handwriting';
import { useTheme } from '@hitaru/ui';
import { Canvas, Circle, DashPathEffect, Group, Path } from '@shopify/react-native-skia';

export interface StrokeCanvasProps {
  size: number;
  /** Traçados de referência mostrados ao fundo. */
  guide: readonly string[];
  strokes: readonly Point[][];
  /** A partir deste índice os traços estão errados. */
  wrongFrom: number | null;
  /** Onde começa o próximo traço. */
  start: Point | null;
}

const MIDDLE = BOX / 2;
const CROSS = `M${MIDDLE} 0V${BOX}M0 ${MIDDLE}H${BOX}`;
const STROKE = { style: 'stroke', strokeCap: 'round', strokeJoin: 'round' } as const;

const toPath = (points: readonly Point[]) => points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join('');

/** O quadro de escrita, na escala do KanjiVG. */
export function StrokeCanvas({ size, guide, strokes, wrongFrom, start }: StrokeCanvasProps) {
  const { colors } = useTheme();
  return (
    <Canvas style={{ width: size, height: size }}>
      <Group transform={[{ scale: size / BOX }]}>
        <Path path={CROSS} {...STROKE} strokeWidth={0.4} color={colors.borderStrong}>
          <DashPathEffect intervals={[2, 2]} />
        </Path>
        {guide.map((path, i) => (
          <Path key={i} path={path} {...STROKE} strokeWidth={5} color={colors.border} />
        ))}
        {strokes.map((points, i) => {
          const wrong = wrongFrom !== null && i >= wrongFrom;
          return <Path key={i} path={toPath(points)} {...STROKE} strokeWidth={4.5} color={wrong ? colors.accent : colors.text} />;
        })}
        {start ? <Circle cx={start.x} cy={start.y} r={2.8} color={colors.accent} /> : null}
      </Group>
    </Canvas>
  );
}
