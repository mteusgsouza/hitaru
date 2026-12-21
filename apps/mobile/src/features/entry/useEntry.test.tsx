import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { emptyDraft, toInput } from './entryDraft';
import { NEW_DECK, useEntry } from './useEntry';
import { useEntryForm } from './useEntryForm';

async function open() {
  const ctx = newContext();
  const form = await renderServiceHook(() => useEntryForm(), ctx);
  await waitFor(() => expect(form.result.current.draft).not.toBeNull());
  await act(async () => form.result.current.patch({ title: 'Obra', minutes: '24' }));
  await act(async () => void (await form.result.current.save()));
  const [entry] = await ctx.immersion.findAll();
  const view = await renderServiceHook(() => useEntry(entry!.id), ctx);
  await waitFor(() => expect(view.result.current.detail).not.toBeNull());
  return { ctx, ...view };
}

describe('registro do diário', () => {
  it('"ontem" volta um dia e campos vazios não viram números', () => {
    const input = toInput({ ...emptyDraft, day: 'yesterday' }, new Date(2026, 11, 20));
    expect(input).toMatchObject({ episode: null, minutes: 0, consumedAt: new Date(2026, 11, 19) });
  });

  it('captura uma frase, cria o deck e passa a sugerir o mesmo deck', async () => {
    const { ctx, result } = await open();
    expect(result.current.target).toBe(NEW_DECK);
    await act(async () => void (await result.current.addPhrase('魔法', ' ')));
    expect(result.current.selected).toHaveLength(1);

    await act(async () => void (await result.current.createCards()));
    const [deck] = await ctx.decks.findAll();
    expect(await ctx.cards.findByDeck(deck!.id)).toHaveLength(2);
    expect(result.current.selected).toEqual([]);
    expect(result.current.target).toBe(deck!.id);
  });
});
