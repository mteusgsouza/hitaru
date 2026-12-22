import type { HandwritingLibrary } from '@hitaru/core';
import data from './data/strokes.json';
import type { Point } from './geometry';
import { pointsOfPath } from './svgPath';

export interface CharacterStrokes {
  char: string;
  /** Traçados SVG na ordem de escrita, num quadro de lado `BOX`. */
  paths: readonly string[];
  /** Os mesmos traços como linhas de pontos. */
  points: readonly Point[][];
}

const STROKES: Readonly<Record<string, readonly string[]>> = data;
/** Pontuação e marcas de padrão gramatical não se escrevem no exercício. */
const IGNORED = /[\s\p{P}\p{S}]/u;

const has = (char: string) => Object.hasOwn(STROKES, char);
const writable = (text: string) => [...text].filter((char) => !IGNORED.test(char) || has(char));

/** Os caracteres de `text` com traços conhecidos, na ordem. */
export function strokesOf(text: string): CharacterStrokes[] {
  return writable(text).filter(has).map((char) => {
    const paths = STROKES[char]!;
    return { char, paths, points: paths.map(pointsOfPath) };
  });
}

/** Porta do core sobre os traços embutidos no app. */
export const bundledHandwriting: HandwritingLibrary = {
  canWrite(text) {
    const chars = writable(text);
    return chars.length > 0 && chars.every(has);
  },
};
