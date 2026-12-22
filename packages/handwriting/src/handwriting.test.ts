import { describe, expect, it } from 'vitest';
import data from './data/strokes.json';
import { distance, resample, type Point } from './geometry';
import { gradeWriting } from './gradeWriting';
import { bundledHandwriting, strokesOf } from './strokeLibrary';
import { pointsOfPath } from './svgPath';

const strokes = (char: string) => strokesOf(char)[0]!.points.map((s) => [...s]);
/** Desenho imperfeito: deslocado e tremido, com menos pontos. */
const sloppy = (stroke: Point[], dx = 4, dy = -3) =>
  resample(stroke, 15).map((p, i) => ({ x: p.x + dx + (i % 2), y: p.y + dy - (i % 3) }));

describe('pointsOfPath', () => {
  it('lê curvas absolutas, relativas e suaves', () => {
    expect(pointsOfPath('M10,10c0,10 10,20 20,20').at(-1)).toEqual({ x: 30, y: 30 });
    expect(pointsOfPath('M10,10C10,20,20,30,30,30s5-1.5,10,0').at(-1)).toEqual({ x: 40, y: 30 });
    expect(pointsOfPath('M1-2.5')).toEqual([{ x: 1, y: -2.5 }]);
    expect(() => pointsOfPath('M0,0A1,1')).toThrow('A');
  });

  it('entende todos os traços embutidos, dentro do quadro', () => {
    const points = Object.values(data).flat().flatMap(pointsOfPath);
    expect(points.every((p) => p.x >= -2 && p.x <= 111 && p.y >= -2 && p.y <= 111)).toBe(true);
  });
});

describe('resample', () => {
  it('espaça por igual e mantém as pontas', () => {
    const line = resample([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 10, y: 0 }], 11);
    expect(line).toHaveLength(11);
    expect(line.at(-1)).toEqual({ x: 10, y: 0 });
    line.slice(1).forEach((p, i) => expect(distance(p, line[i]!)).toBeCloseTo(1));
  });
});

describe('gradeWriting', () => {
  it('aceita a escrita imperfeita de todos os caracteres', () => {
    const failed = Object.keys(data).filter((char) => {
      const reference = strokes(char);
      return !gradeWriting(reference.map((s) => sloppy(s)), reference).complete;
    });
    expect(failed).toEqual([]);
  });

  it('desenho incompleto e certo não é erro', () => {
    const water = strokes('水');
    expect(gradeWriting(water.slice(0, 3), water)).toEqual({ correct: 3, total: 4, mistake: null, complete: false });
  });

  it('diz o que está errado no primeiro traço ruim', () => {
    const [a, b, c, d] = strokes('水') as [Point[], Point[], Point[], Point[]];
    const water = [a, b, c, d];
    expect(gradeWriting([a, d], water).mistake).toEqual({ index: 1, problem: 'order' });
    expect(gradeWriting([[...a].reverse()], water).mistake).toEqual({ index: 0, problem: 'reversed' });
    expect(gradeWriting([a, b, [{ x: 5, y: 100 }, { x: 100, y: 100 }]], water).mistake?.problem).toBe('shape');
    expect(gradeWriting([a, b, c, d, a], water)).toMatchObject({ correct: 4, mistake: { problem: 'extra' }, complete: false });
    expect(gradeWriting([[{ x: 52, y: 15 }]], water).correct).toBe(0);
  });

  it('não confunde caracteres parecidos', () => {
    const wrong = (drawn: string, expected: string) => gradeWriting(strokes(drawn), strokes(expected)).complete;
    expect([wrong('土', '大'), wrong('人', '入'), wrong('川', '三'), wrong('水', '木')]).toEqual([false, false, false, false]);
  });
});

describe('bundledHandwriting', () => {
  it('só aceita textos com todos os traços conhecidos', () => {
    expect(bundledHandwriting.canWrite('食べる')).toBe(true);
    expect(bundledHandwriting.canWrite('鬱')).toBe(false);
    expect(bundledHandwriting.canWrite('。')).toBe(false);
    expect(strokesOf('食べる。').map((s) => s.char)).toEqual(['食', 'べ', 'る']);
  });
});
