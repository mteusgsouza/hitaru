import type { DeckId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useDeckDetail } from './useDeckDetail';

const DECK = 'deck-n5' as DeckId;

async function open() {
  const ctx = newContext();
  const view = await renderServiceHook(() => useDeckDetail(DECK), ctx);
  await waitFor(() => expect(view.result.current?.detail).toBeTruthy());
  return { ctx, ...view };
}

describe('useDeckDetail', () => {
  it('oferece o que o conteúdo permite, com os modos do catálogo marcados', async () => {
    const { ctx, result } = await open();
    expect(result.current.offered).toEqual(['recognition', 'recall', 'writing', 'speaking', 'listening']);
    expect(result.current.selected).toEqual(['recognition', 'writing']);
    await act(async () => result.current.toggleMode('writing', false));
    await act(async () => void (await result.current.add()));
    expect((await ctx.cards.findByDeck(DECK)).map((c) => c.template)).toEqual(Array(3).fill('recognition'));
    expect(result.current.detail?.overview?.noteCount).toBe(3);
  });

  it('liga outro modo depois de adicionado e já o deixa escolhido', async () => {
    const { ctx, result } = await open();
    await act(async () => void (await result.current.add()));
    expect(result.current.missing).toEqual(['recall', 'speaking', 'listening']);
    await act(async () => void (await result.current.addMode('speaking')));
    expect(result.current).toMatchObject({ missing: ['recall', 'listening'], studyMode: 'speaking' });
    expect((await ctx.cards.findByDeck(DECK)).filter((c) => c.template === 'speaking')).toHaveLength(3);
  });

  it('não permite adicionar sem modo', async () => {
    const { ctx, result } = await open();
    await act(async () => result.current.toggleMode('recognition', false));
    await act(async () => result.current.toggleMode('writing', false));
    await act(async () => void (await result.current.add()));
    expect(result.current.error).toContain('modo');
    expect(await ctx.decks.findAll()).toEqual([]);
  });

  it('cria minha versão', async () => {
    const { ctx, result } = await open();
    await act(async () => void (await result.current.createMyVersion()));
    expect((await ctx.decks.findAll()).map((d) => d.ownerId)).toEqual(['local']);
  });

  it('muda como o limite de novos é contado', async () => {
    const { ctx, result } = await open();
    await act(async () => void (await result.current.add()));
    expect(result.current.detail?.deck.limits.newScope).toBe('mode');
    await act(async () => void (await result.current.setNewScope('deck')));
    expect(result.current.detail?.deck.limits.newScope).toBe('deck');
    expect((await ctx.decks.findById(DECK))?.limits.newScope).toBe('deck');
  });
});
