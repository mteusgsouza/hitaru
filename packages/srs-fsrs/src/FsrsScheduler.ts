import { RATINGS, type Rating, type SrsScheduler, type SrsState } from '@hitaru/core';
import { DefaultScheduler } from 'ts-fsrs';
import { fromFsrsCard, RATING_TO_GRADE, toFsrsCard, type FsrsCard } from './mapping';

export interface FsrsOptions {
  /** Retenção desejada (0.7–0.97). O Anki usa 0.9 por padrão. */
  desiredRetention?: number;
  maximumIntervalDays?: number;
  learningSteps?: `${number}${'m' | 'h' | 'd'}`[];
  relearningSteps?: `${number}${'m' | 'h' | 'd'}`[];
}

type Engine = Awaited<ReturnType<typeof DefaultScheduler<'FSRS-6'>>>;

/**
 * Adaptador FSRS-6 (o mesmo modelo usado pelo Anki), para que os intervalos
 * calculados aqui e no Anki sejam equivalentes.
 */
export class FsrsScheduler implements SrsScheduler {
  private constructor(private readonly engine: Engine) {}

  static async create(options: FsrsOptions = {}): Promise<FsrsScheduler> {
    const engine = await DefaultScheduler({
      version: 'FSRS-6',
      desiredRetention: options.desiredRetention ?? 0.9,
      maximumInterval: options.maximumIntervalDays ?? 36_500,
      learningSteps: options.learningSteps ?? ['1m', '10m'],
      relearningSteps: options.relearningSteps ?? ['10m'],
      enableShortTerm: true,
      enableFuzz: false,
    });
    return new FsrsScheduler(engine);
  }

  next(state: SrsState, rating: Rating, now: Date): SrsState {
    const result = this.engine.review({ card: toFsrsCard(state), grade: RATING_TO_GRADE[rating], now });
    return fromFsrsCard(result.card as FsrsCard);
  }

  preview(state: SrsState, now: Date): Record<Rating, Date> {
    return Object.fromEntries(RATINGS.map((r) => [r, this.next(state, r, now).due])) as Record<Rating, Date>;
  }
}
