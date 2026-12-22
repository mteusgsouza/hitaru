export interface Point {
  x: number;
  y: number;
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const between = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** `count` pontos igualmente espaçados ao longo da linha, com as duas pontas. */
export function resample(points: readonly Point[], count: number): Point[] {
  const [first] = points;
  if (!first) return [];
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1]! + distance(points[i - 1]!, points[i]!));
  const total = lengths[lengths.length - 1]!;
  if (total === 0) return Array.from({ length: count }, () => first);

  let segment = 1;
  return Array.from({ length: count }, (_, i) => {
    const target = (total * i) / (count - 1);
    while (segment < points.length - 1 && lengths[segment]! < target) segment++;
    const start = lengths[segment - 1]!;
    const span = lengths[segment]! - start;
    return between(points[segment - 1]!, points[segment]!, span === 0 ? 0 : (target - start) / span);
  });
}

export function lengthOf(points: readonly Point[]): number {
  return points.reduce((sum, p, i) => (i === 0 ? 0 : sum + distance(points[i - 1]!, p)), 0);
}
