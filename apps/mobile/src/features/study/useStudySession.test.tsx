import { AddCatalogDeck, type DeckId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useStudySession } from './useStudySession';

const DECK = 'deck-n5' as DeckId;
/** Sorteio fixo, para a ordem ser sempre a mesma no teste. */
const lowest = () => 0;

async function open(noteCount = 2) {
  const ctx = newContext(noteCount);
  await new AddCatalogDeck(ctx).execute(DECK);
  const view = await renderServiceHook(() => useStudySession('recognition', DECK, lowest), ctx);
  await waitFor(() => expect(view.result.current?.item).toBeTruthy());
  return { ctx, ...view };
}

describe('useStudySession', () => {
  it('registra a resposta e avança até terminar', async () => {
    const { ctx, result } = await open();
    expect(result.current.total).toBe(2);
    expect(result.current.intervals?.good).toBe('3 dias');

    await act(async () => result.current.rate('good'));
    expect(result.current).toMatchObject({ index: 1 });
    await act(async () => result.current.rate('easy'));
    expect(result.current.item).toBeNull();
    expect(ctx.reviewLogs.logs.map((l) => [l.rating, l.template])).toEqual([
      ['good', 'recognition'],
      ['easy', 'recognition'],
    ]);
  });

  it('traz de volta na mesma sessão o que ainda está aprendendo', async () => {
    const { result } = await open(1);
    await act(async () => result.current.rate('again'));
    expect(result.current).toMatchObject({ index: 1, total: 2 });
    expect(result.current.item?.card.srs.phase).toBe('relearning');
  });

  it('repete em outra ordem, sem mudar a primeira passada', async () => {
    const { result } = await open(5);
    const seen: string[] = [];
    while (result.current.item) {
      seen.push(result.current.item.note.id);
      await act(async () => result.current.rate(seen.length <= 5 ? 'again' : 'easy'));
    }
    const [first, second] = [seen.slice(0, 5), seen.slice(5)];
    expect(first).toEqual(['note-1', 'note-2', 'note-3', 'note-4', 'note-5']);
    expect([...second].sort()).toEqual(first);
    expect(second).not.toEqual(first);
  });
});
