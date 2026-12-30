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

  it('números do teclado japonês valem; "1e2" não é cem', () => {
    const numbers = (episode: string, minutes: string) => toInput({ ...emptyDraft, episode, minutes }, new Date(2026, 11, 20));
    expect(numbers('１', '２０')).toMatchObject({ episode: 1, minutes: 20 });
    expect(numbers('1.5', '1e2')).toMatchObject({ episode: Number.NaN, minutes: Number.NaN });
  });

  it('dois toques em Adicionar guardam a frase uma vez', async () => {
    const { ctx, result } = await open();
    const { addPhrase } = result.current;
    await act(async () => void (await Promise.all([addPhrase('魔法', ''), addPhrase('魔法', '')])));
    expect(await ctx.phrases.findByEntry(result.current.detail!.entry.id)).toHaveLength(1);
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
