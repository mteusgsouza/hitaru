import type { Point } from './geometry';

const STEPS = 12;

const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
const mirror = (p: Point, around: Point): Point => ({ x: 2 * around.x - p.x, y: 2 * around.y - p.y });

function bezier(p0: Point, p1: Point, p2: Point, p3: Point): Point[] {
  return Array.from({ length: STEPS }, (_, i) => {
    const t = (i + 1) / STEPS;
    const u = 1 - t;
    const mix = (k: 'x' | 'y') => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k];
    return { x: mix('x'), y: mix('y') };
  });
}

function pairs(args: string): Point[] {
  const numbers = (args.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
  return Array.from({ length: Math.floor(numbers.length / 2) }, (_, i) => ({ x: numbers[2 * i]!, y: numbers[2 * i + 1]! }));
}

/** Quantos pontos cada repetição do comando consome. O KanjiVG só usa estes. */
const SIZE: Record<string, number> = { M: 1, L: 1, S: 2, C: 3 };

/** Transforma um traçado do KanjiVG numa linha de pontos. */
export function pointsOfPath(d: string): Point[] {
  const points: Point[] = [];
  let control: Point | null = null;

  for (const [, letter = '', args = ''] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const command = letter.toUpperCase();
    const size = SIZE[command];
    if (!size) throw new Error(`Comando de traçado não suportado: ${letter}`);
    const all = pairs(args);
    for (let i = 0; i + size <= all.length; i += size) {
      const current: Point = points[points.length - 1] ?? { x: 0, y: 0 };
      const group = all.slice(i, i + size).map((p) => (letter === command ? p : add(current, p)));
      const end = group[size - 1]!;
      if (size === 1) {
        points.push(end);
        control = null;
        continue;
      }
      const second = group[size - 2]!;
      const first: Point = command === 'C' ? group[0]! : control ? mirror(control, current) : current;
      points.push(...bezier(current, first, second, end));
      control = second;
    }
  }
  return points;
}
