import { newSrsState } from '@hitaru/core';
import { beforeAll, describe, expect, it } from 'vitest';
import { FsrsScheduler } from './FsrsScheduler';

const now = new Date('2026-01-01T00:00:00Z');
const MIN = 60_000;
let scheduler: FsrsScheduler;

beforeAll(async () => {
  scheduler = await FsrsScheduler.create();
});

describe('FsrsScheduler', () => {
  it('card novo + "bom" entra em aprendizado no próximo passo (10 min)', () => {
    const next = scheduler.next(newSrsState(now), 'good', now);

    expect(next.phase).toBe('learning');
    expect(next.reps).toBe(1);
    expect(next.due.getTime() - now.getTime()).toBe(10 * MIN);
  });

  it('a prévia ordena os intervalos: errei < difícil < bom < fácil', () => {
    const preview = scheduler.preview(newSrsState(now), now);
    const t = (d: Date) => d.getTime();

    expect(t(preview.again)).toBeLessThan(t(preview.hard));
    expect(t(preview.hard)).toBeLessThan(t(preview.good));
    expect(t(preview.good)).toBeLessThan(t(preview.easy));
  });

  it('errar um card em revisão conta um lapso e volta a reaprender', () => {
    let state = scheduler.next(newSrsState(now), 'easy', now);
    expect(state.phase).toBe('review');

    const later = new Date(state.due);
    state = scheduler.next(state, 'again', later);

    expect(state.phase).toBe('relearning');
    expect(state.lapses).toBe(1);
  });
});
