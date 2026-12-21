import { AddCatalogDeck, type DeckId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useStudySession } from './useStudySession';

const DECK = 'deck-n5' as DeckId;

async function open(noteCount = 2) {
  const ctx = newContext(noteCount);
  await new AddCatalogDeck(ctx).execute(DECK);
  const view = await renderServiceHook(() => useStudySession('recognition', DECK), ctx);
  await waitFor(() => expect(view.result.current?.item).toBeTruthy());
  return { ctx, ...view };
}

describe('useStudySession', () => {
  it('revela, registra a resposta e avança até terminar', async () => {
    const { ctx, result } = await open();
    expect(result.current.total).toBe(2);
    expect(result.current.intervals?.good).toBe('3 dias');

    await act(async () => result.current.reveal());
    expect(result.current.revealed).toBe(true);
    await act(async () => result.current.rate('good'));
    expect(result.current).toMatchObject({ index: 1, revealed: false });
    await act(async () => result.current.rate('easy'));
    expect(result.current.item).toBeNull();
    expect(ctx.reviewLogs.logs.map((l) => [l.rating, l.template])).toEqual([
      ['good', 'recognition'],
      ['easy', 'recognition'],
    ]);
  });

  it('devolve para o fim da fila o que ainda está aprendendo', async () => {
    const { result } = await open(1);
    await act(async () => result.current.rate('again'));
    expect(result.current).toMatchObject({ index: 1, total: 2 });
    expect(result.current.item?.card.srs.phase).toBe('relearning');
  });
});
