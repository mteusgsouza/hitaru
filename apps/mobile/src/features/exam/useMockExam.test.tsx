import type { DeckPackage } from '@hitaru/core';
import { aDeckPackage, makeTestContext } from '@hitaru/core/testing';
import { act, waitFor } from '@testing-library/react-native';
import { renderServiceHook } from '@/testing/renderServiceHook';
import { useMockExam } from './useMockExam';

function kanjiDeck(): DeckPackage {
  const pkg = aDeckPackage(5);
  const notes = pkg.notes.map((n, i) => ({
    ...n,
    fields: { expression: '日月火水木'[i]!, reading: `よみ${i}`, meaning: `sentido ${i}`, extra: {} },
  }));
  return { ...pkg, notes };
}

async function open() {
  const ctx = makeTestContext([kanjiDeck()]);
  const view = await renderServiceHook(() => useMockExam('N5'), ctx);
  await waitFor(() => expect(view.result.current?.question).toBeTruthy());
  return { ctx, ...view };
}

describe('useMockExam', () => {
  it('guarda as respostas ao navegar e corrige no fim', async () => {
    const { ctx, result } = await open();
    expect(result.current).toMatchObject({ total: 5, remainingMs: 5 * 45_000 });
    await act(async () => result.current.choose(result.current.question!.answer));
    await act(async () => result.current.next());
    await act(async () => result.current.back());
    expect(result.current.selected).toBe(result.current.question!.answer);
    ctx.clock.set(new Date(ctx.clock.now().getTime() + 90_000));
    for (let i = 0; i < 5; i++) await act(async () => result.current.next());
    expect(result.current.result?.scores).toEqual([{ section: 'language', correct: 1, total: 5 }]);
    expect(await ctx.exams.findByLevel('N5')).toMatchObject([{ durationMs: 90_000 }]);
  });

  it('entrega sozinho quando o tempo acaba, uma vez só', async () => {
    const { ctx, result } = await open();
    ctx.clock.set(new Date(ctx.clock.now().getTime() + 5 * 45_000));
    await waitFor(() => expect(result.current.result).toBeTruthy(), { timeout: 3000 });
    expect(await ctx.exams.findByLevel('N5')).toMatchObject([{ durationMs: 5 * 45_000 }]);
  });
});
