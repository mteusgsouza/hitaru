/** Formas das marcas: cada uma se reconhece sem depender da cor. */
export const CALENDAR_MARKS = ['circle', 'square', 'triangle', 'cross'] as const;
export type CalendarMark = (typeof CALENDAR_MARKS)[number];

/** Lado do quadrado em que cada forma é desenhada, e a distância entre duas. */
export const MARK_SIZE = 7;
export const MARK_STEP = 8;

const SHAPES: Record<CalendarMark, (x: number) => string> = {
  circle: (x) => `M${x + 0.5} 3.5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z`,
  square: (x) => `M${x + 1} 1h5v5h-5z`,
  triangle: (x) => `M${x + 3.5} 0.3l3.2 6h-6.4z`,
  cross: (x) => `M${x + 2.3} 0.5h2.4v1.8h1.8v2.4h-1.8v1.8h-2.4v-1.8h-1.8v-2.4h1.8z`,
};

/** Traçado SVG das formas em fila. */
export const marksPath = (marks: readonly CalendarMark[]): string =>
  marks.map((mark, index) => SHAPES[mark](index * MARK_STEP)).join('');

export const marksWidth = (count: number): number => Math.max(0, count * MARK_STEP - (MARK_STEP - MARK_SIZE));
