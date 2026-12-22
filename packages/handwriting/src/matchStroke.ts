import { distance, lengthOf, resample, type Point } from './geometry';

/** Lado do quadro do KanjiVG: os traços do usuário precisam estar nesta escala. */
export const BOX = 109;

const SAMPLES = 24;
/** Tolerâncias em unidades do quadro: folgadas para o dedo, mas sem aceitar outro traço. */
const MAX_MEAN = 13;
const MAX_END = 26;
const LENGTH_RANGE = [0.45, 2] as const;
/** Traços curtos (濁点, 点) mudam muito de direção com o tremor do dedo. */
const SHORT = 14;
const MIN_DIRECTION = 0.5;

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

/** Média dos cossenos entre os trechos: 1 = mesma direção o tempo todo. */
function directionMatch(a: Point[], b: Point[]): number {
  const step = 6;
  const cosines: number[] = [];
  for (let i = step; i < a.length; i += step) {
    const [u, v] = [a, b].map((p) => ({ x: p[i]!.x - p[i - step]!.x, y: p[i]!.y - p[i - step]!.y })) as [Point, Point];
    const size = Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y);
    cosines.push(size === 0 ? 0 : (u.x * v.x + u.y * v.y) / size);
  }
  return mean(cosines);
}

/** O traço desenhado corresponde ao de referência (posição, direção e tamanho)? */
export function strokeMatches(drawn: readonly Point[], reference: readonly Point[]): boolean {
  if (drawn.length === 0) return false;
  const [a, b] = [resample(drawn, SAMPLES), resample(reference, SAMPLES)];
  const gaps = a.map((p, i) => distance(p, b[i]!));
  if (mean(gaps) > MAX_MEAN || gaps[0]! > MAX_END || gaps[SAMPLES - 1]! > MAX_END) return false;

  const expected = lengthOf(reference);
  if (expected <= SHORT) return true;
  const ratio = lengthOf(drawn) / expected;
  if (ratio < LENGTH_RANGE[0] || ratio > LENGTH_RANGE[1]) return false;
  return directionMatch(a, b) >= MIN_DIRECTION;
}
